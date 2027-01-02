import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Link, useFocusEffect } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import { initDatabase, getAllSentimentRecords, getAllVlogRecords, getAllGpsRecords } from "../../utils/database";
import { requestNotificationPermissions, scheduleDailyNotifications } from "../../utils/notifications";
import { colors, getMood, shadow } from "../../utils/theme";
import InsightsCard from "../../utils/InsightsCard";
import SuggestionsCard from "../../utils/SuggestionsCard";

export default function HomeScreen() {
  const [stats, setStats] = useState({
    sentimentCount: 0,
    vlogCount: 0,
    gpsCount: 0,
  });
  const [recentMoods, setRecentMoods] = useState([]);
  const [allSentiments, setAllSentiments] = useState([]);

  useEffect(() => {
    // 初始化資料庫
    initDatabase();
    
    // 請求通知權限並設定每日提醒
    setupNotifications();
    
    // 載入統計資料
    loadStats();
  }, []);

  // Refresh when returning from the record screen
  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const setupNotifications = async () => {
    const granted = await requestNotificationPermissions();
    if (granted) {
      await scheduleDailyNotifications();
    }
  };

  const loadStats = () => {
    const sentiments = getAllSentimentRecords();
    const vlogs = getAllVlogRecords();
    const gps = getAllGpsRecords();

    setAllSentiments(sentiments);
    setStats({
      sentimentCount: sentiments.length,
      vlogCount: vlogs.length,
      gpsCount: gps.length,
    });

    // Latest 7 entries, oldest -> newest (records come back newest first)
    setRecentMoods(
      sentiments
        .slice(0, 7)
        .reverse()
        .map((r) => ({ id: r.id, mood: getMood(r.valence, r.arousal) }))
    );
  };

  const latestMood = recentMoods.length ? recentMoods[recentMoods.length - 1].mood : null;

  return (
    <ScrollView style={styles.scrollView}>
      <View style={styles.container}>
        <Text style={styles.title}>Emotion Record</Text>
        <Text style={styles.subtitle}>A quiet place to check in with yourself</Text>

        {/* Recent mood + statistics: side by side on wide screens, stacked on phones */}
        <View style={styles.cardRow}>
        <View
          style={[
            styles.moodCard,
            latestMood && { backgroundColor: latestMood.soft },
          ]}
        >
          <Text style={styles.moodCardLabel}>Lately you've felt</Text>
          <Text style={[styles.moodCardTitle, latestMood && { color: latestMood.color }]}>
            {latestMood ? `${latestMood.emoji}  ${latestMood.label}` : "No entries yet"}
          </Text>
          <View style={styles.dotRow}>
            {recentMoods.map((m) => (
              <View key={m.id} style={[styles.dot, { backgroundColor: m.mood.color }]} />
            ))}
          </View>
        </View>

        {/* 統計資料卡片 */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Records So Far</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.sentimentCount}</Text>
              <Text style={styles.statLabel}>Mood Surveys</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.vlogCount}</Text>
              <Text style={styles.statLabel}>Video Logs</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.gpsCount}</Text>
              <Text style={styles.statLabel}>Locations</Text>
            </View>
          </View>
        </View>
        </View>

        {/* 功能按鈕 */}
        <View style={styles.buttonContainer}>
          {/* Note: <Link asChild> merges `style` with object spread, so pass a flattened
              object (an array would become {0: ..., 1: ...} and crash on web). */}
          <Link href="/record" asChild>
            <TouchableOpacity style={StyleSheet.flatten([styles.btn, { backgroundColor: colors.primary }])}>
              <Text style={styles.btnText}>New Entry</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/history" asChild>
            <TouchableOpacity style={StyleSheet.flatten([styles.btn, { backgroundColor: colors.secondary }])}>
              <Text style={styles.btnText}>View History</Text>
            </TouchableOpacity>
          </Link>

          <Link href="/(tabs)/settings" asChild>
            <TouchableOpacity style={StyleSheet.flatten([styles.btn, { backgroundColor: colors.neutral }])}>
              <Text style={styles.btnText}>Settings</Text>
            </TouchableOpacity>
          </Link>
        </View>

        <InsightsCard records={allSentiments} />
        <SuggestionsCard records={allSentiments} />

        {/* 提示訊息 */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Daily reminders arrive at 10:00, 15:00 and 20:00
          </Text>
          <Text style={styles.infoText}>
            Tap "New Entry" to log your mood, a short video and your location
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
    padding: 20,
    maxWidth: 980,
    width: "100%",
    alignSelf: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "300",
    letterSpacing: 2,
    textAlign: "center",
    marginTop: 16,
    marginBottom: 6,
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    color: colors.textSoft,
    marginBottom: 24,
  },
  // Cards wrap: 1 column on phones, 2 columns once there is room (>= ~620px)
  cardRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -8,
  },
  moodCard: {
    backgroundColor: colors.chip,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    marginHorizontal: 8,
    flexGrow: 1,
    flexBasis: 280,
  },
  moodCardLabel: {
    fontSize: 12,
    color: colors.textSoft,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  moodCardTitle: {
    fontSize: 22,
    fontWeight: "500",
    color: colors.textSoft,
    marginTop: 6,
  },
  dotRow: {
    flexDirection: "row",
    marginTop: 14,
    minHeight: 14,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 8,
  },
  statsCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    marginHorizontal: 8,
    flexGrow: 1,
    flexBasis: 280,
    ...shadow,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 16,
    color: colors.text,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 28,
    fontWeight: "300",
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSoft,
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
    marginBottom: 12,
  },
  btn: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 12,
    marginHorizontal: 6,
    flexGrow: 1,
    flexBasis: 180,
  },
  btnText: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  infoBox: {
    backgroundColor: colors.chip,
    borderRadius: 16,
    padding: 16,
    marginTop: 4,
  },
  infoText: {
    fontSize: 13,
    color: colors.textSoft,
    marginBottom: 6,
    lineHeight: 19,
  },
});
