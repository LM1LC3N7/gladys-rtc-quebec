# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [0.1.9] - 2026-12-31

### Fixed

- During an outage of Transitous (the timetable), the last departures stayed on screen as if they were
  current, and the configuration page said "connected". After about 3 minutes (three failed reads in a
  row at least), a stop now shows 999 and "No data right now", and the configuration page says so, until
  the next good read.
- "Departure approaching" could announce, once the source was back, a bus already gone, or a threshold
  crossed up to 15 minutes earlier. A bus that left during the failure is no longer announced, and after
  5 minutes without a good read the thresholds crossed meanwhile are dropped.

## [0.1.8] - 2026-12-31

### Security

- `ws` 8.23.4 in the lock (GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr,
  GHSA-8862-65x6-997w, GHSA-25qv-j4h4-x525; dependency of the integration SDK);
  the development tools updated there too (`npm audit`: 0).

## [0.1.7] - 2026-12-30

### Fixed

- Every stop was in error since the RTC renumbered its stops (`1-1134` became `0:1134`): the departures are back, with nothing to redo for the stops already added, except the ones below.
- A stop whose identifier changes again is now found by the number on its sign.
- "Timetable unavailable" instead of "No upcoming departure" when the timetable service has nothing for a stop, or when the RTC removed the stop.
- Scene action "Read the next departures": when the timetable is unavailable it succeeds, with the summary "Timetable unavailable" and empty numbers (`count` is 0 only when no departure is coming).
- A stop the timetable service does not find is looked for again at the next refresh, then every 15 minutes.
- "Departure approaching" trigger: at a stop with few buses, where the list also holds the same trip of the next days, it fired at every refresh; it now fires once per departure and threshold.
- The status line names the routes of your stop filters that are not in the RTC route list.

### Changed

- Stop and route lists updated to the RTC data of 2026-12-30. The RTC removed 194 stops and 37 routes (11G, 13A, 13B, 14, 14A, 14G, 15, 15A, 15B, 25, 25G, 33, 54A, 55A, 64, 65, 75, 77, 79G, 86G, 92A, 133, 214, 215, 230, 239, 277, 315, 332, 344, 377, 391, 402, 420, 460, 577, 915). **To do if you use one of them**: a removed stop shows "Timetable unavailable", look for the one next to it; a stop filtered on a removed route (`1022@11G`) shows "No upcoming departure" for good, change its filter. In both cases add the new device from the Discover tab, then delete the old one.

## [0.1.6] - 2026-12-10

### Fixed

- Line status widget: the title showed "[object Object]".

## [0.1.5] - 2026-12-09

### Changed

- Cover: the official logo of RTC (with its trademark notice)

## [0.1.4] - 2026-12-03

### Security

- `ws` 8.23.1 in the lock (GHSA-37g9-w4hg-h9qr, memory exhaustion from unbounded pong replies; dependency of the integration SDK).

## [0.1.3] - 2026-11-24

### Changed

- Integration SDK 0.16 (no change for the devices).
- Declared for Canada only (`countries: ["CA"]`): the Gladys catalog of an
  instance located elsewhere no longer lists it in its browse views (the
  search still finds it). Requires Gladys 5.3.0 or later.

## [0.1.2] - 2026-10-13

### Changed

- Shared tooling of the LM1LC3N7 Gladys integrations: CI on Node 22 and 24 with `npm audit`, Release workflow driven by this changelog, GitHub Releases from its sections, grouped Dependabot updates.
- Gladys integration SDK 0.15: poll-frequency and batch validation of the discovered devices, state heartbeat, the SDK fake Gladys for the tests.

## [0.1.1] - 2026-10-11

### Fixed

- The status line says why no stop was found (no house location, location
  refused) even when the line status is the only device.

## [0.1.0] - 2026-10-11

### Added

- First version, derived from gladys-stm (STM Montréal) and gladys-translink.
- Next departures of every RTC stop, from the RTC timetable through
  Transitous: no account, no key.
- àVélo stations: bikes, e-bikes and free docks.
- The closest stops and àVélo stations suggested from the house location.
- Stop search by name or number, in the stop list shipped with the image.
- Dashboard widgets, scene triggers and scene action (Gladys 5.1.0+).

[Unreleased]: https://github.com/LM1LC3N7/gladys-rtc-quebec/compare/v0.1.9...HEAD
[0.1.9]: https://github.com/LM1LC3N7/gladys-rtc-quebec/compare/v0.1.8...v0.1.9
[0.1.8]: https://github.com/LM1LC3N7/gladys-rtc-quebec/compare/v0.1.7...v0.1.8
[0.1.7]: https://github.com/LM1LC3N7/gladys-rtc-quebec/compare/v0.1.6...v0.1.7
[0.1.6]: https://github.com/LM1LC3N7/gladys-rtc-quebec/compare/v0.1.5...v0.1.6
[0.1.5]: https://github.com/LM1LC3N7/gladys-rtc-quebec/compare/v0.1.4...v0.1.5
[0.1.4]: https://github.com/LM1LC3N7/gladys-rtc-quebec/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/LM1LC3N7/gladys-rtc-quebec/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/LM1LC3N7/gladys-rtc-quebec/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/LM1LC3N7/gladys-rtc-quebec/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/LM1LC3N7/gladys-rtc-quebec/releases/tag/v0.1.0
