import { useMemo } from "react";
import { View, Text, TouchableOpacity, Linking, StyleSheet } from "react-native";
import { colors, shadow } from "./theme";
import { summarize } from "./insights";
import { suggestions, SOURCES, DISCLAIMER } from "./suggestions";

const DAY_MS = 86400000;

export default function SuggestionsCard({ records }) {
  // Based on the last 7 days; falls back to the latest entry
  const { mood, basis } = useMemo(() => {
    if (!records.length) return { mood: null, basis: "" };
    const cutoff = Date.now() - 7 * DAY_MS;
    const recent = records.filter((r) => new Date(r.timestamp).getTime() >= cutoff);
    if (recent.length) {
      const s = summarize(recent);
      return { mood: s.avgMood, basis: `your last 7 days (${recent.length} ${recent.length === 1 ? "entry" : "entries"})` };
    }
    const s = summarize([records[0]]);
    return { mood: s.avgMood, basis: "your latest entry" };
  }, [records]);

  if (!mood) return null;
  const content = suggestions[mood.key];

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Gentle suggestions</Text>
      <View style={[styles.intro, { backgroundColor: mood.soft }]}>
        <Text style={[styles.introMood, { color: mood.color }]}>
          {mood.emoji}  Based on {basis}: {mood.label}
        </Text>
        <Text style={styles.introText}>{content.intro}</Text>
      </View>

      {content.tips.map((tip) => (
        <View key={tip.title} style={styles.tip}>
          <Text style={styles.tipIcon}>{tip.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>{tip.title}</Text>
            <Text style={styles.tipText}>{tip.text}</Text>
            <TouchableOpacity onPress={() => Linking.openURL(SOURCES[tip.source].url)}>
              <Text style={[styles.source, { color: mood.color }]}>Source: {SOURCES[tip.source].label} ↗</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 20, marginBottom: 16, ...shadow },
  title: { fontSize: 16, fontWeight: "500", color: colors.text, marginBottom: 14 },
  intro: { borderRadius: 16, padding: 16, marginBottom: 14 },
  introMood: { fontSize: 14, fontWeight: "500", marginBottom: 6 },
  introText: { fontSize: 13, color: colors.textSoft, lineHeight: 19 },
  tip: { flexDirection: "row", marginBottom: 14 },
  tipIcon: { fontSize: 22, marginRight: 12, width: 30 },
  tipTitle: { fontSize: 14, fontWeight: "500", color: colors.text },
  tipText: { fontSize: 13, color: colors.textSoft, lineHeight: 19, marginTop: 2 },
  source: { fontSize: 11, marginTop: 4 },
  disclaimer: { fontSize: 11, color: colors.textFaint, lineHeight: 16, marginTop: 4 },
});
