# Flow Meter Telemetry — Demo Dashboard

> **All data in this project is SIMULATED. No physical flow meter is connected.**

A small prototype of what a flow-meter telemetry dashboard could look like, hosted on
Netlify (static site + Netlify Functions). Built to demonstrate the UI and the data-handling
logic over time, not to report real measurements.

## API

| Endpoint | Description |
|---|---|
| `/api/telemetry?date=YYYY-MM-DD` | One day's reading (defaults to today, UTC) |
| `/api/telemetry-range?from=YYYY-MM-DD&to=YYYY-MM-DD` | Daily readings, inclusive (max 1100 days) |

Every response includes `"label": "SIMULATED"`.

## How this works / honesty note

- **There is no sensor.** Every number on this dashboard is generated or stored reference data.
- **2023-01-01 to 2024-12-31:** readings come from `public/data/historical.json`, a dataset
  produced by `generate.js` (seeded random values, 8–16 L/min daily average flow, cumulative
  volume = flow × 1440 min/day). Status: `HISTORICAL_SIMULATED`.
- **After 2024-12-31:** the API returns `flow_rate: 0`, `total_volume: 0`, status
  `SIMULATED_NO_SENSOR`. **This is expected behaviour, not a fault.** It mirrors what an honest
  telemetry system should show when nothing is attached: no data, rather than invented
  values. Because today is after 2024, the "Live reading" card will always show zero.
- **Before 2023-01-01:** zero, status `BEFORE_RECORD_START`.
- A date inside 2023–2024 that is missing from the JSON (e.g. when using the small sample file)
  returns zero with status `MISSING_FROM_DATASET`.
- The badge "Simulated data — no physical sensor attached." is always visible so no viewer is misled.

## Regenerate the full dataset

```bash
node generate.js   # writes 731 daily readings to public/data/historical.json
```

## Local development (optional)

```bash
npx netlify-cli dev   # serves the site and functions at http://localhost:8888
```
