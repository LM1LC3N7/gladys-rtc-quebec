# TODO

## Next patch

- Migration review minors: see `_lots/migration-reviews/w12-gladys-rtc-quebec-r1.md`.
- 124 stops of `gtfs/stops.json` have no trip at all until June 2027 (71 were already in the previous table; checked on 2600): "Timetable unavailable" for good, yet suggested near the house like the others. Drop them in `scripts/update-stops.mjs` (review `_lots/hors-lot/review-rtc-ttc-r1.md`, minor 6).

## Decisions

- **"Departure approaching" (2026-12-31)**: left as it is. Transitous has the
  timetable only (no real time in 1,760 stop times) and one stop id per pole: 0
  repeat on 22 stops replayed.
- Logo (2026-12-09): official, header of rtcquebec.ca (symbol logo-rtc of themes/custom/rtc/assets/icons/symbols.svg, white as in the site CSS, on a dark card, northeast corner); legal pages (/propos/juridique) have no logo or brand clause; owner Réseau de transport de la Capitale read in the footer.
