/**
 * GET /api/telemetry?date=YYYY-MM-DD
 * Returns a single day's SIMULATED reading. Defaults to today (UTC).
 */
const { todayUTC, isValidDate, getReading, json, NOTE } = require("../lib/telemetry-core");

exports.handler = async (event) => {
  // Read ?date=, fall back to today's UTC date.
  const params = event.queryStringParameters || {};
  const date = params.date || todayUTC();

  // Reject malformed dates with a clear message.
  if (!isValidDate(date)) {
    return json(400, { error: "Invalid date. Use YYYY-MM-DD.", label: "SIMULATED" });
  }

  return json(200, { ...getReading(date), note: NOTE });
};
