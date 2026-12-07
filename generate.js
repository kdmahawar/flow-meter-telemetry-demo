/**
 * generate.js — builds a full SIMULATED daily dataset for 2023-01-01 .. 2024-12-31
 * and writes it to public/data/historical.json.
 *
 * Usage:  node generate.js
 *
 * - flow_rate: daily average flow, 8–16 L/min, with a gentle seasonal wave + noise
 * - total_volume: cumulative litres since 2023-01-01 (flow_rate × 1440 min/day)
 * Uses a seeded random generator so every run produces the same data.
 */
const fs = require("fs");
const path = require("path");

// Small seeded PRNG (mulberry32) — reproducible "random" values.
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20230101);

const start = new Date("2023-01-01T00:00:00Z");
const end = new Date("2024-12-31T00:00:00Z");
const readings = [];
let total = 0;
let dayIndex = 0;

for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1), dayIndex++) {
  // Seasonal wave (±2 L/min over a year) around a 12 L/min mean, plus ±2 noise.
  const seasonal = 2 * Math.sin((2 * Math.PI * dayIndex) / 365);
  const noise = (rand() - 0.5) * 4;
  let flow = 12 + seasonal + noise;
  flow = Math.min(16, Math.max(8, flow)); // clamp to 8–16
  flow = Math.round(flow * 100) / 100;

  total += flow * 1440; // litres for the day
  readings.push({
    date: d.toISOString().slice(0, 10),
    flow_rate: flow,
    total_volume: Math.round(total),
  });
}

const out = {
  label: "SIMULATED",
  description: "Simulated reference dataset. No physical flow meter attached.",
  units: { flow_rate: "L/min (daily average)", total_volume: "L (cumulative)" },
  generated_by: "generate.js",
  readings,
};

const file = path.join(__dirname, "public", "data", "historical.json");
fs.writeFileSync(file, JSON.stringify(out, null, 2));
console.log(`Wrote ${readings.length} simulated readings to ${file}`);
