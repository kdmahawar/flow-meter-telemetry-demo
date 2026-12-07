/**
 * Shared logic for both telemetry functions.
 * ALL DATA IS SIMULATED. No physical sensor is attached.
 *
 * Rules:
 *  - date < 2023-01-01            -> zero reading, status "BEFORE_RECORD_START"
 *  - 2023-01-01 .. 2024-12-31     -> value from historical.json, status "HISTORICAL_SIMULATED"
 *                                    (if the date is missing from the file -> zero, "MISSING_FROM_DATASET")
 *  - date > 2024-12-31            -> zero reading, status "SIMULATED_NO_SENSOR"
 */

// require() makes the bundler pack the JSON into the function automatically.
const historical = require("../../public/data/historical.json");

const RECORD_START = "2023-01-01";
const RECORD_END = "2024-12-31";
const MAX_RANGE_DAYS = 1100; // keeps responses small on the free tier

// Build a date -> reading lookup once per cold start.
const byDate = new Map(historical.readings.map((r) => [r.date, r]));

/** Today's date as YYYY-MM-DD in UTC (Netlify servers run in UTC). */
function todayUTC() {
  return new Date().toISOString().slice(0, 10);
}

/** True if s is a real calendar date in YYYY-MM-DD form. */
function isValidDate(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}

/** Build one reading object for a given date, applying the rules above. */
function getReading(date) {
  const base = { date, label: "SIMULATED", unit_flow: "L/min", unit_volume: "L" };

  // ISO date strings compare correctly as plain strings.
  if (date < RECORD_START) {
    return { ...base, flow_rate: 0, total_volume: 0, status: "BEFORE_RECORD_START" };
  }
  if (date > RECORD_END) {
    return { ...base, flow_rate: 0, total_volume: 0, status: "SIMULATED_NO_SENSOR" };
  }
  const row = byDate.get(date);
  if (!row) {
    return { ...base, flow_rate: 0, total_volume: 0, status: "MISSING_FROM_DATASET" };
  }
  return {
    ...base,
    flow_rate: row.flow_rate,
    total_volume: row.total_volume,
    status: "HISTORICAL_SIMULATED",
  };
}

/** Every date from `from` to `to` inclusive, as YYYY-MM-DD strings. */
function dateRange(from, to) {
  const out = [];
  const d = new Date(from + "T00:00:00Z");
  const end = new Date(to + "T00:00:00Z");
  while (d <= end) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

/** Standard JSON response with CORS + no caching. */
function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify(body, null, 2),
  };
}

const NOTE = "Simulated data — no physical sensor attached.";

module.exports = {
  RECORD_START, RECORD_END, MAX_RANGE_DAYS, NOTE,
  todayUTC, isValidDate, getReading, dateRange, json,
};
