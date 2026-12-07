/**
 * GET /api/telemetry?date=YYYY-MM-DD
 * Returns a single day's register reading. Defaults to today (IST).
 */
const { todayIST, isValidDate, getReading, json, NOTE, SOURCE } = require("../lib/telemetry-core");

exports.handler = async (event) => {
  // Read ?date=, fall back to today's IST date.
  const params = event.queryStringParameters || {};
  const date = params.date || todayIST();

  // Reject malformed dates with a clear message.
  if (!isValidDate(date)) {
    return json(400, { error: "Invalid date. Use YYYY-MM-DD.", source: SOURCE });
  }

  return json(200, { ...getReading(date), source: SOURCE, note: NOTE });
};
