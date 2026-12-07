/**
 * GET /api/telemetry-range?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns an array of daily register readings (inclusive), same rules as /api/telemetry.
 */
const {
  todayIST, isValidDate, getReading, dateRange, json, NOTE, SOURCE, MAX_RANGE_DAYS,
} = require("../lib/telemetry-core");

exports.handler = async (event) => {
  const params = event.queryStringParameters || {};
  const to = params.to || todayIST();
  const from = params.from || to; // default: a single day

  // 1. Validate both dates.
  if (!isValidDate(from) || !isValidDate(to)) {
    return json(400, { error: "Invalid from/to. Use YYYY-MM-DD.", source: SOURCE });
  }
  // 2. Make sure the range runs forwards.
  if (from > to) {
    return json(400, { error: "'from' must be on or before 'to'.", source: SOURCE });
  }
  // 3. Cap range length so a single request can't produce a huge payload.
  const days = dateRange(from, to);
  if (days.length > MAX_RANGE_DAYS) {
    return json(400, {
      error: `Range too large (${days.length} days). Max is ${MAX_RANGE_DAYS}.`,
      source: SOURCE,
    });
  }

  // 4. Build one reading per day.
  const readings = days.map(getReading);

  return json(200, { source: SOURCE, note: NOTE, from, to, count: readings.length, readings });
};
