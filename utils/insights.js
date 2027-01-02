// Period statistics and comparison for the Insights card.
import { getMood } from "./theme";

const DAY_MS = 24 * 60 * 60 * 1000;

const inRange = (records, startMs, endMs) =>
  records.filter((r) => {
    const t = new Date(r.timestamp).getTime();
    return t >= startMs && t < endMs;
  });

// Average scores, mood distribution and "overall" mood for a set of sentiment rows.
export const summarize = (rows) => {
  if (!rows.length) return null;

  let v = 0;
  let a = 0;
  let d = 0;
  const counts = { happy: 0, calm: 0, low: 0, anxious: 0, tired: 0 };

  rows.forEach((r) => {
    v += r.valence;
    a += r.arousal;
    d += r.dominance;
    counts[getMood(r.valence, r.arousal).key] += 1;
  });

  const n = rows.length;
  const valence = v / n;
  const arousal = a / n;
  const dominance = d / n;

  // Most frequent mood (ties broken by the mood of the average scores)
  const avgMood = getMood(valence, arousal);
  const dominantKey = Object.keys(counts).reduce((best, key) => {
    if (counts[key] > counts[best]) return key;
    if (counts[key] === counts[best] && key === avgMood.key) return key;
    return best;
  }, avgMood.key);

  return { count: n, valence, arousal, dominance, counts, avgMood, dominantKey };
};

// Compare the last `days` days with the `days` days before that.
export const comparePeriods = (records, days, now = Date.now()) => {
  const end = now + 1;
  const mid = now - days * DAY_MS;
  const start = now - 2 * days * DAY_MS;

  return {
    current: summarize(inRange(records, mid, end)),
    previous: summarize(inRange(records, start, mid)),
  };
};

export const formatDelta = (delta) => {
  if (Math.abs(delta) < 0.05) return "–";
  return `${delta > 0 ? "▲" : "▼"} ${Math.abs(delta).toFixed(1)}`;
};

// A gentle, non-clinical one-line takeaway.
export const describeChange = (current, previous, days) => {
  if (!current) return `No entries in the last ${days} days yet.`;
  if (!previous) return "Not enough earlier entries to compare yet. Keep checking in!";

  const dv = current.valence - previous.valence;
  const da = current.arousal - previous.arousal;

  let text;
  if (Math.abs(dv) < 0.5) text = "Your overall mood has been about the same as the period before";
  else if (dv > 0) text = "Your overall mood has felt brighter than the period before";
  else text = "Your overall mood has felt a little heavier than the period before";

  if (da >= 1) text += ", with more energy.";
  else if (da <= -1) text += ", and at a slower, quieter pace.";
  else text += ".";

  return text;
};
