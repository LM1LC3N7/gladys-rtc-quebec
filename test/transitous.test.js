// -----------------------------------------------------------------------------
// Transitous client: departures of a stop code, route labels, descriptions.
// -----------------------------------------------------------------------------

import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  clearTransitousCache,
  DeparturesUnavailableError,
  describeStop,
  FIRST_UNKNOWN_MAX_AGE_MS,
  formatRoutes,
  gtfsId,
  knownStop,
  scheduledDepartures,
  stopTimes,
  tidyHeadsign,
  TransitousError,
  UNAVAILABLE_MAX_AGE_MS,
} from '../src/api/transitous.js';
import { distanceMeters, stopByCode } from '../src/api/stops.js';
import { NETWORK } from '../src/network.js';
import { stopTimesPayload } from './helpers/fixtures.js';
import { restoreFetch, stubFetch } from './helpers/stubFetch.js';

const HOME = { lat: 46.817, lon: -71.212 };
const NOW = Date.UTC(2026, 9, 11, 16, 0, 0);

beforeEach(() => clearTransitousCache());
afterEach(() => restoreFetch());

test('Transitous ids give back the GTFS ids', () => {
  assert.equal(gtfsId('ca-qc-RTC_0:1022'), '0:1022');
  assert.equal(gtfsId('20261011_06:12_ca-qc-RTC_123456'), '123456');
  assert.equal(gtfsId(undefined), '');
});

test('a stop code is asked by its GTFS id, with a User-Agent', async () => {
  const calls = stubFetch({ '/v5/stoptimes': stopTimesPayload(NOW, [{ minutes: 3 }]) });
  await stopTimes('1022');
  assert.match(calls[0].url, /stopId=ca-qc-RTC_1%3A1022&n=10&radius=1&exactRadius=true/);
  assert.match(calls[0].headers['User-Agent'], /^gladys-rtc-quebec\/.*github\.com/);
  await assert.rejects(stopTimes('00000'), TransitousError);
});

test('the departures: route labels from the table, other bays and termini dropped', async () => {
  stubFetch({
    '/v5/stoptimes': stopTimesPayload(NOW, [
      { minutes: 3 },
      {
        minutes: 7,
        routeId: '18',
        shortName: '18',
        headsign: 'Université Laval (Ouest)',
        delayMinutes: 2,
      },
      // Transitous answers for a group of stops: the other side of the
      // street is another sign.
      { minutes: 8, stopId: '0:1064' },
      { minutes: 9, cancelled: true },
      { minutes: 10, pickupType: 'NOT_ALLOWED' },
      // A route the table does not know: the short name, without its zeros.
      { minutes: 11, routeId: 'new', shortName: '0R5', headsign: 'Hastings', realTime: true },
    ]),
  });
  const departures = await stopTimes('1022');
  assert.deepEqual(
    departures.map(({ route, headsign, delaySeconds, realtime }) => [
      route,
      headsign,
      delaySeconds,
      realtime,
    ]),
    [
      ['1', 'Station Belvédère (Nord)', 0, false],
      ['18', 'Université Laval (Ouest)', 120, false],
      ['R5', 'Hastings', 0, true],
    ],
  );
});

test('headsigns lose the route they repeat', () => {
  assert.equal(tidyHeadsign('3 Main/To Marine Dr Station', '3'), 'Main/To Marine Dr Station');
  assert.equal(tidyHeadsign('Canada Line To YVR-Airport', 'Canada Line'), 'YVR-Airport');
  assert.equal(tidyHeadsign('UBC', '99'), 'UBC');
  assert.equal(tidyHeadsign('99', '99'), '99');
  assert.equal(tidyHeadsign('Hospital ~ Hôpital', '45'), 'Hospital / Hôpital');
});

test('scheduled departures have the shape of the real-time board', async () => {
  stubFetch({
    '/v5/stoptimes': stopTimesPayload(NOW, [
      { minutes: -5 },
      { minutes: 4, routeId: '18', shortName: '18', headsign: 'Université Laval (Ouest)' },
      { minutes: 2 },
    ]),
  });
  const board = await scheduledDepartures({ id: '1022', routes: [] }, { now: NOW });
  assert.deepEqual(
    board.map(({ route, minutes, realtime, headsign }) => [route, minutes, realtime, headsign]),
    [
      ['1', 2, false, 'Station Belvédère (Nord)'],
      ['18', 4, false, 'Université Laval (Ouest)'],
    ],
  );
  const filtered = await scheduledDepartures({ id: '1022', routes: ['18'] }, { now: NOW });
  assert.deepEqual(
    filtered.map((departure) => departure.route),
    ['18'],
  );
});

test('a stop description is cached for a day, and survives a failed refresh', async () => {
  const calls = stubFetch({
    '/v5/stoptimes': stopTimesPayload(NOW, [
      { minutes: 1, routeId: '18', shortName: '18', headsign: 'Université Laval (Ouest)' },
      { minutes: 2 },
      { minutes: 3 },
    ]),
  });
  const description = await describeStop('1022', { now: NOW });
  assert.equal(
    formatRoutes(description),
    '1 → Station Belvédère (Nord), 18 → Université Laval (Ouest)',
  );
  assert.equal(description.name, 'Saint-Paul / A.-Martin');
  assert.deepEqual(description.trips.get('T0'), {
    route: '18',
    headsign: 'Université Laval (Ouest)',
  });
  await describeStop('1022', { now: NOW + 3_600_000 });
  assert.equal(calls.length, 1);
  assert.equal(knownStop('1022'), description);

  restoreFetch();
  stubFetch({ '/v5/stoptimes': { status: 503, body: 'down' } });
  const stale = await describeStop('1022', { now: NOW + 2 * 86_400_000 });
  assert.equal(stale, description);
  assert.equal(await describeStop('00000', { now: NOW }), null);
});

test('a route serving both directions lists both', async () => {
  stubFetch({
    '/v5/stoptimes': stopTimesPayload(NOW, [
      { minutes: 1, headsign: 'West' },
      { minutes: 2, headsign: 'East' },
      { minutes: 3, headsign: 'West' },
    ]),
  });
  assert.equal(formatRoutes(await describeStop('1022', { now: NOW })), '1 → West/East');
});

test('distances', () => {
  assert.equal(distanceMeters(HOME, HOME), 0);
  const oneKmNorth = { lat: HOME.lat + 1 / 111.2, lon: HOME.lon };
  assert.ok(Math.abs(distanceMeters(HOME, oneKmNorth) - 1000) < 5);
});

// --- Transitous without an answer: unknown, never "no departure" ---------------

test('no timetable at all is unknown, not "no departure", and is not asked every poll', async () => {
  const calls = stubFetch({ '/v5/stoptimes': { stopTimes: [] } });
  const stop = { id: '1022', routes: [] };
  await assert.rejects(scheduledDepartures(stop, { now: NOW }), (err) => {
    assert.ok(err instanceof DeparturesUnavailableError);
    assert.match(err.userMessage.fr, /^Horaire indisponible/);
    assert.match(err.userMessage.en, /^Timetable unavailable/);
    return true;
  });
  await assert.rejects(
    scheduledDepartures(stop, { now: NOW + UNAVAILABLE_MAX_AGE_MS - 1 }),
    DeparturesUnavailableError,
  );
  assert.equal(calls.length, 1);
  // A clock put back must not freeze the answer.
  await assert.rejects(
    scheduledDepartures(stop, { now: NOW - 60_000 }),
    DeparturesUnavailableError,
  );
  assert.equal(calls.length, 2);
  restoreFetch();
  stubFetch({ '/v5/stoptimes': stopTimesPayload(NOW, [{ minutes: 30 }]) });
  const later = await scheduledDepartures(stop, { now: NOW + UNAVAILABLE_MAX_AGE_MS });
  assert.equal(later.length, 1);
});

test('a covered timetable without a departure stays "no departure"', async () => {
  stubFetch({
    '/v5/stoptimes': stopTimesPayload(NOW, [
      { minutes: 9, cancelled: true },
      { minutes: 10, pickupType: 'NOT_ALLOWED' },
    ]),
  });
  assert.deepEqual(await scheduledDepartures({ id: '1022', routes: [] }, { now: NOW }), []);
  // A route filter matching nothing is an answer too.
  restoreFetch();
  stubFetch({ '/v5/stoptimes': stopTimesPayload(NOW, [{ minutes: 3 }]) });
  assert.deepEqual(await scheduledDepartures({ id: '1022', routes: ['ZZ'] }, { now: NOW }), []);
});

/**
 * Transitous after the operator renumbered its stops: 404 for the id of the
 * stop table, the pole on the map under its new id, `NEW-1022`.
 */
function renumbered({ poles = ['NEW-1022'] } = {}) {
  const place = (id, stopCode) => ({ stopId: `${NETWORK.transitousPrefix}${id}`, stopCode });
  return {
    '/v5/stoptimes': (href) =>
      new URL(href).searchParams.get('stopId') === `${NETWORK.transitousPrefix}NEW-1022`
        ? stopTimesPayload(NOW, [
            { minutes: 4, stopId: 'NEW-1022' },
            { minutes: 6, stopId: 'NEW-OTHER' },
          ])
        : { status: 404, body: '{"error":"no radius: stop_found=false, center_parsed=false"}' },
    '/v1/map/stops': [
      place('NEW-OTHER', '99999'),
      // The same number on the sign of another operator.
      { stopId: 'ca-other_1022', stopCode: '1022' },
      ...poles.map((id) => place(id, '1022')),
    ],
  };
}

test('a stop whose id changed at Transitous is found again by the code on its sign', async () => {
  const calls = stubFetch(renumbered());
  const stop = { id: '1022', routes: [] };
  const board = await scheduledDepartures(stop, { now: NOW });
  assert.deepEqual(
    board.map((departure) => departure.minutes),
    [4],
  );
  assert.equal(calls.length, 3);
  const box = new URL(calls[1].url).searchParams;
  const { lat, lon } = stopByCode('1022');
  const [south, west] = box.get('min').split(',').map(Number);
  const [north, east] = box.get('max').split(',').map(Number);
  assert.ok(south < lat && lat < north && west < lon && lon < east);
  assert.ok(north - south < 0.01 && east - west < 0.01);
  // The new id is remembered: one request from then on.
  await scheduledDepartures(stop, { now: NOW });
  assert.equal(calls.length, 4);
});

test('a stop Transitous has under no id at all is unavailable, without insisting', async () => {
  const calls = stubFetch(renumbered({ poles: [] }));
  const stop = { id: '1022', routes: [] };
  await assert.rejects(scheduledDepartures(stop, { now: NOW }), (err) =>
    /n’a pas l’arrêt 1022/.test(err.userMessage.fr),
  );
  const askedAt = async (now, requests) => {
    await assert.rejects(scheduledDepartures(stop, { now }), DeparturesUnavailableError);
    assert.equal(calls.length, requests);
  };
  // A first 404 may be passing: asked again a minute later, then every 15.
  await askedAt(NOW + FIRST_UNKNOWN_MAX_AGE_MS - 1, 2);
  const second = NOW + FIRST_UNKNOWN_MAX_AGE_MS;
  await askedAt(second, 4);
  await askedAt(second + UNAVAILABLE_MAX_AGE_MS - 1, 4);
  await askedAt(second + UNAVAILABLE_MAX_AGE_MS, 6);
});

test('a passing 404 costs a minute, each time', async () => {
  const stop = { id: '1022', routes: [] };
  const down = renumbered({ poles: [] });
  const up = { '/v5/stoptimes': stopTimesPayload(NOW, [{ minutes: 30 }]) };
  const read = (answers, now) => {
    restoreFetch();
    stubFetch(answers);
    return scheduledDepartures(stop, { now });
  };
  await assert.rejects(read(down, NOW), DeparturesUnavailableError);
  assert.equal((await read(up, NOW + FIRST_UNKNOWN_MAX_AGE_MS)).length, 1);
  // The answer in between makes the next 404 a first one again.
  await assert.rejects(read(down, NOW + 300_000), DeparturesUnavailableError);
  assert.equal((await read(up, NOW + 300_000 + FIRST_UNKNOWN_MAX_AGE_MS)).length, 1);
});

test('two reads failing together are one failure: still asked again a minute later', async () => {
  const calls = stubFetch(renumbered({ poles: [] }));
  const read = (now) => scheduledDepartures({ id: '1022', routes: [] }, { now });
  await Promise.allSettled([read(NOW), read(NOW)]);
  const before = calls.length;
  await assert.rejects(read(NOW + FIRST_UNKNOWN_MAX_AGE_MS), DeparturesUnavailableError);
  assert.equal(calls.length, before + 2);
});

test('an outage is an outage: no search, no "unavailable"', async () => {
  const calls = stubFetch({ '/v5/stoptimes': { status: 503, body: 'down' } });
  await assert.rejects(
    scheduledDepartures({ id: '1022', routes: [] }, { now: NOW }),
    (err) => err instanceof TransitousError && !(err instanceof DeparturesUnavailableError),
  );
  assert.equal(calls.length, 1);
});

test('a pole renamed under a known station is still the sign it names', async () => {
  const payload = stopTimesPayload(NOW, [
    { minutes: 5, stopId: 'NEW-POLE' },
    { minutes: 6, stopId: 'NEW-OTHER' },
  ]);
  payload.stopTimes[0].place.stopCode = '1022';
  payload.stopTimes[1].place.stopCode = '99999';
  stubFetch({ '/v5/stoptimes': payload });
  const board = await scheduledDepartures({ id: '1022', routes: [] }, { now: NOW });
  assert.deepEqual(
    board.map((departure) => departure.minutes),
    [5],
  );
});
