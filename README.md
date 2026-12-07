# FlowWatch — Flow Meter Dashboard

Netlify static site + Netlify Functions showing daily flow meter readings.

## Data source (honesty note)

- All readings come from `public/data/historical.json`, converted from the Excel file
  **Meter_Reading_KL_1.xlsx** (daily meter register, 2023-01-01 to 2026-12-07).
- This is **not live sensor telemetry**. The page says so in a badge that is always visible.
- Flow rate shown = that day's KL / 24 (daily average), not an instantaneous reading.
- Statuses: `RECORDED`, `RECORDED_ZERO_USE` (register shows 0 KL that day),
  `NO_RECORD` (after the last register date), `BEFORE_RECORD_START`, `MISSING_FROM_REGISTER`.

## API

| Endpoint | Description |
|---|---|
| `/api/telemetry?date=YYYY-MM-DD` | One day (defaults to today, IST) |
| `/api/telemetry-range?from=YYYY-MM-DD&to=YYYY-MM-DD` | Daily rows, inclusive (max 1500 days) |

## Updating the data

Replace `public/data/historical.json` with new rows in the same format
(`date`, `meter_reading`, `used_kl`) and redeploy.
