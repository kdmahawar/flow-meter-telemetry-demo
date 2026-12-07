/**
 * Shared logic for both telemetry functions.
 *
 * Data source: public/data/historical.json, converted from Meter_Reading_KL.xlsx
 * (daily meter reading register). This is NOT live sensor telemetry.
 *
 * Rules:
 *  - date found in the register      -> that day's values, status "RECORDED"
 *                                       (used_kl = 0 that day -> status "RECORDED_ZERO_USE")
 *  - date before the first entry      -> zeros, status "BEFORE_RECORD_START"
 *  - date after the last entry        -> zeros, status "NO_RECORD"
 *  - date inside the range but absent -> zeros, status "MISSING_FROM_REGISTER"
 */

// require() makes the bundler pack the JSON into the function automatically.
const register = require("../../public/data/historical.json");

const MAX_RANGE_DAYS = 1500;
const SOURCE = register.source;
const NOTE = "Data from uploaded meter reading register (Excel) — not live sensor telemetry.";

// Build a date -> row lookup once per cold start.
const rows = register.readings;
const byDate = new Map(rows.map((r) => [r.date, r]));
const RECORD_START = rows[0].date;
const RECORD_END = rows[rows.length - 1].date;

/** Today's date as YYYY-MM-DD in India time (IST), since the register is kept in IST. */
function todayIST() {
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

/** True if s is a real calendar date in YYYY-MM-DD form. */
function isValidDate(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}

/** Build one reading object for a given date, applying the rules above. */
function getReading(date) {
  const empty = { date, meter_reading: 0, used_kl: 0, avg_flow_m3h: 0, unit: "KL" };

  if (date < RECORD_START) return { ...empty, status: "BEFORE_RECORD_START" };
  if (date > RECORD_END) return { ...empty, status: "NO_RECORD" };

  const row = byDate.get(date);
  if (!row) return { ...empty, status: "MISSING_FROM_REGISTER" };

  return {
    date,
    meter_reading: row.meter_reading,                  // cumulative KL (= m³)
    used_kl: row.used_kl,                              // KL used that day
    avg_flow_m3h: Math.round((row.used_kl / 24) * 100) / 100, // daily average flow
    unit: "KL",
    status: row.used_kl > 0 ? "RECORDED" : "RECORDED_ZERO_USE",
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

module.exports = {
  RECORD_START, RECORD_END, MAX_RANGE_DAYS, NOTE, SOURCE,
  todayIST, isValidDate, getReading, dateRange, json,
};
