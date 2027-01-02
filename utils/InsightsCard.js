import { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors, moods, shadow } from "./theme";
import { comparePeriods, describeChange, formatDelta } from "./insights";

const RANGES = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

const METRICS = [
  { key: "valence", label: "Valence", hint: "unpleasant → pleasant", goodWhenUp: true },
  { key: "arousal", label: "Arousal", hint: "calm → excited", goodWhenUp: null },
  { key: "dominance", label: "Dominance", hint: "controlled → in control", goodWhenUp: true },
];

const pct = (value) => `${Math.max(0, Math.min(100, (value / 9) * 100))}%`;

export default function InsightsCard({ records }) {
  const [days, setDays] = useState(30);
  const { current, previous } = useMemo(() => comparePeriods(records, days), [records, days]);

  const accent = current ? current.avgMood.color : colors.neutral;

  const deltaColor = (metric, delta) => {
    if (Math.abs(delta) < 0.05 || metric.goodWhenUp === null) return colors.textSoft;
    const good = metric.goodWhenUp ? delta > 0 : delta < 0;
    return good ? colors.primary : "#A79880"; // sage for "up", muted oat for "down" (never alarming red)
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Insights</Text>
        <View style={styles.segment}>
          {RANGES.map((r) => (
            <TouchableOpacity
              key={r.days}
              style={[styles.segmentBtn, days === r.days && { backgroundColor: accent }]}
              onPress={() => setDays(r.days)}
            >
              <Text style={[styles.segmentText, days === r.days && styles.segmentTextActive]}>{r.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {!current ? (
        <Text style={styles.empty}>{describeChange(null, null, days)}</Text>
      ) : (
        <>
          {/* Overall mood for the period */}
          <View style={[styles.summary, { backgroundColor: current.avgMood.soft }]}>
            <Text style={styles.summaryLabel}>Average over the last {days} days</Text>
            <Text style={[styles.summaryMood, { color: current.avgMood.color }]}>
              {current.avgMood.emoji}  {current.avgMood.label}
            </Text>
            <Text style={styles.summaryMeta}>
              {current.count} {current.count === 1 ? "entry" : "entries"}
              {previous ? ` · ${previous.count} before` : ""}
            </Text>
          </View>

          {/* Averages vs previous period */}
          {METRICS.map((m) => {
            const value = current[m.key];
            const prev = previous ? previous[m.key] : null;
            return (
              <View key={m.key} style={styles.metric}>
                <View style={styles.metricTop}>
                  <View>
                    <Text style={styles.metricLabel}>{m.label}</Text>
                    <Text style={styles.metricHint}>{m.hint}</Text>
                  </View>
                  <View style={styles.metricRight}>
                    <Text style={[styles.metricValue, { color: accent }]}>{value.toFixed(1)}</Text>
                    {prev !== null && (
                      <Text style={[styles.metricDelta, { color: deltaColor(m, value - prev) }]}>
                        {formatDelta(value - prev)}
                      </Text>
                    )}
                  </View>
                </View>

                <View style={styles.track}>
                  <View style={[styles.fill, { width: pct(value), backgroundColor: accent }]} />
                </View>
                {prev !== null && (
                  <View style={[styles.track, styles.trackPrev]}>
                    <View style={[styles.fill, { width: pct(prev), backgroundColor: colors.neutral }]} />
                  </View>
                )}
              </View>
            );
          })}

          {previous && (
            <View style={styles.legend}>
              <View style={[styles.legendDot, { backgroundColor: accent }]} />
              <Text style={styles.legendText}>This period</Text>
              <View style={[styles.legendDot, { backgroundColor: colors.neutral, marginLeft: 14 }]} />
              <Text style={styles.legendText}>Period before ({previous.avgMood.emoji} {previous.avgMood.label})</Text>
            </View>
          )}

          {/* Mood distribution */}
          <Text style={styles.sectionLabel}>Mood mix</Text>
          <View style={styles.stack}>
            {Object.values(moods).map((m) =>
              current.counts[m.key] > 0 ? (
                <View key={m.key} style={{ flex: current.counts[m.key], backgroundColor: m.color }} />
              ) : null
            )}
          </View>
          <View style={styles.chips}>
            {Object.values(moods).map((m) =>
              current.counts[m.key] > 0 ? (
                <View key={m.key} style={[styles.chip, { backgroundColor: m.soft }]}>
                  <Text style={[styles.chipText, { color: m.color }]}>
                    {m.emoji} {m.label.split(" / ")[0]} · {current.counts[m.key]}
                  </Text>
                </View>
              ) : null
            )}
          </View>

          <Text style={styles.takeaway}>{describeChange(current, previous, days)}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    ...shadow,
  },
  headerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: { fontSize: 16, fontWeight: "500", color: colors.text },
  segment: {
    flexDirection: "row",
    backgroundColor: colors.chip,
    borderRadius: 14,
    padding: 3,
  },
  segmentBtn: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: 11 },
  segmentText: { fontSize: 12, color: colors.textSoft, fontWeight: "500" },
  segmentTextActive: { color: "#FFFFFF" },
  empty: { fontSize: 14, color: colors.textSoft, paddingVertical: 8 },
  summary: { borderRadius: 16, padding: 16, marginBottom: 18 },
  summaryLabel: { fontSize: 12, color: colors.textSoft, letterSpacing: 0.5 },
  summaryMood: { fontSize: 20, fontWeight: "500", marginTop: 4 },
  summaryMeta: { fontSize: 12, color: colors.textSoft, marginTop: 6 },
  metric: { marginBottom: 14 },
  metricTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 8 },
  metricLabel: { fontSize: 14, color: colors.text, fontWeight: "500" },
  metricHint: { fontSize: 11, color: colors.textFaint, marginTop: 1 },
  metricRight: { flexDirection: "row", alignItems: "baseline" },
  metricValue: { fontSize: 22, fontWeight: "300" },
  metricDelta: { fontSize: 12, marginLeft: 8, fontWeight: "600" },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.chip, overflow: "hidden" },
  trackPrev: { height: 5, marginTop: 4, opacity: 0.9 },
  fill: { height: "100%", borderRadius: 4 },
  legend: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", marginBottom: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  legendText: { fontSize: 11, color: colors.textSoft },
  sectionLabel: { fontSize: 12, color: colors.textSoft, letterSpacing: 0.5, marginTop: 14, marginBottom: 8 },
  stack: { flexDirection: "row", height: 12, borderRadius: 6, overflow: "hidden", backgroundColor: colors.chip },
  chips: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
  chip: { borderRadius: 12, paddingVertical: 4, paddingHorizontal: 10, marginRight: 8, marginBottom: 6 },
  chipText: { fontSize: 12, fontWeight: "500" },
  takeaway: { fontSize: 13, color: colors.textSoft, lineHeight: 19, marginTop: 10 },
});
