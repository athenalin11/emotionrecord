import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useState, useEffect } from "react";
import { getAllSentimentRecords, getAllVlogRecords, getAllGpsRecords } from "../utils/database";
import { colors, getMood, shadow } from "../utils/theme";
import VideoPreview from "../utils/VideoPreview";

export default function HistoryScreen() {
  const [sentimentRecords, setSentimentRecords] = useState([]);
  const [vlogRecords, setVlogRecords] = useState([]);
  const [gpsRecords, setGpsRecords] = useState([]);
  const [activeTab, setActiveTab] = useState('sentiment');

  useEffect(() => {
    loadAllRecords();
  }, []);

  const loadAllRecords = () => {
    setSentimentRecords(getAllSentimentRecords());
    setVlogRecords(getAllVlogRecords());
    setGpsRecords(getAllGpsRecords());
  };

  // Vlog / GPS rows have no scores of their own: borrow the color of the mood
  // entry closest in time (same check-in), falling back to the neutral "tired" tone.
  const moodNear = (isoString) => {
    const t = new Date(isoString).getTime();
    let best = null;
    let bestDiff = 10 * 60 * 1000; // within 10 minutes
    sentimentRecords.forEach((s) => {
      const diff = Math.abs(new Date(s.timestamp).getTime() - t);
      if (diff <= bestDiff) {
        best = s;
        bestDiff = diff;
      }
    });
    return best ? getMood(best.valence, best.arousal) : getMood(5, 1);
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderSentimentRecords = () => {
    if (sentimentRecords.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No mood records yet</Text>
        </View>
      );
    }

    return sentimentRecords.map((record) => {
      const mood = getMood(record.valence, record.arousal);
      return (
      <View
        key={record.id}
        style={[styles.recordCard, { borderLeftColor: mood.color, backgroundColor: mood.soft }]}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.recordTime}>{formatDate(record.timestamp)}</Text>
          <View style={[styles.moodChip, { backgroundColor: mood.color }]}>
            <Text style={styles.moodChipText}>{mood.emoji} {mood.label}</Text>
          </View>
        </View>
        <View style={styles.recordContent}>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Valence</Text>
            <Text style={[styles.scoreValue, { color: mood.color }]}>{record.valence}/9</Text>
          </View>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Arousal</Text>
            <Text style={[styles.scoreValue, { color: mood.color }]}>{record.arousal}/9</Text>
          </View>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Dominance</Text>
            <Text style={[styles.scoreValue, { color: mood.color }]}>{record.dominance}/9</Text>
          </View>
          {record.notes && (
            <Text style={styles.notes}>{record.notes}</Text>
          )}
        </View>
      </View>
      );
    });
  };

  const renderVlogRecords = () => {
    if (vlogRecords.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No video records yet</Text>
        </View>
      );
    }

    return vlogRecords.map((record) => {
      const mood = moodNear(record.timestamp);
      return (
      <View
        key={record.id}
        style={[styles.recordCard, { borderLeftColor: mood.color, backgroundColor: mood.soft }]}
      >
        <Text style={styles.recordTime}>{formatDate(record.timestamp)}</Text>
        <View style={styles.recordContent}>
          <Text style={styles.vlogInfo}>🎥 Duration: {record.duration} sec</Text>
          <Text style={styles.vlogPath} numberOfLines={1}>
            {record.video_uri.startsWith('data:') ? 'Webcam clip (stored in this browser)' : record.video_uri}
          </Text>
          <VideoPreview uri={record.video_uri} />
        </View>
      </View>
      );
    });
  };

  const renderGpsRecords = () => {
    if (gpsRecords.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No location records yet</Text>
        </View>
      );
    }

    return gpsRecords.map((record) => {
      const mood = moodNear(record.timestamp);
      return (
      <View
        key={record.id}
        style={[styles.recordCard, { borderLeftColor: mood.color, backgroundColor: mood.soft }]}
      >
        <Text style={styles.recordTime}>{formatDate(record.timestamp)}</Text>
        <View style={styles.recordContent}>
          <Text style={styles.gpsInfo}>
            📍 Latitude: {record.latitude.toFixed(6)}
          </Text>
          <Text style={styles.gpsInfo}>
            📍 Longitude: {record.longitude.toFixed(6)}
          </Text>
          {record.accuracy && (
            <Text style={styles.gpsInfo}>
              🎯 Accuracy: ±{record.accuracy.toFixed(1)}m
            </Text>
          )}
        </View>
      </View>
      );
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
      </View>

      {/* 標籤選擇器 */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'sentiment' && styles.tabActive]}
          onPress={() => setActiveTab('sentiment')}
        >
          <Text style={[styles.tabText, activeTab === 'sentiment' && styles.tabTextActive]}>
            Mood ({sentimentRecords.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'vlog' && styles.tabActive]}
          onPress={() => setActiveTab('vlog')}
        >
          <Text style={[styles.tabText, activeTab === 'vlog' && styles.tabTextActive]}>
            Video ({vlogRecords.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'gps' && styles.tabActive]}
          onPress={() => setActiveTab('gps')}
        >
          <Text style={[styles.tabText, activeTab === 'gps' && styles.tabTextActive]}>
            Location ({gpsRecords.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* 記錄列表 */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.listContent}>
        {activeTab === 'sentiment' && renderSentimentRecords()}
        {activeTab === 'vlog' && renderVlogRecords()}
        {activeTab === 'gps' && renderGpsRecords()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    padding: 20,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 22,
    fontWeight: "400",
    letterSpacing: 1,
    color: colors.text,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    padding: 16,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    color: colors.textSoft,
    fontWeight: "400",
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  // Cards wrap into 1 column on phones and 2-3 columns on wide screens
  listContent: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    alignContent: "flex-start",
    maxWidth: 1100,
    width: "100%",
    alignSelf: "center",
    paddingBottom: 24,
  },
  recordCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderLeftWidth: 6,
    borderLeftColor: colors.border,
    padding: 16,
    marginBottom: 12,
    marginHorizontal: 6,
    flexGrow: 1,
    flexBasis: 300,
    ...shadow,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  moodChip: {
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  moodChipText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  recordTime: {
    fontSize: 12,
    color: colors.textSoft,
    marginBottom: 8,
  },
  recordContent: {
    marginTop: 4,
  },
  scoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  scoreLabel: {
    fontSize: 14,
    color: colors.textSoft,
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  notes: {
    fontSize: 14,
    color: colors.text,
    marginTop: 8,
    fontStyle: "italic",
  },
  vlogInfo: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
  },
  vlogPath: {
    fontSize: 12,
    color: colors.textFaint,
    marginTop: 4,
  },
  gpsInfo: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
  },
  emptyContainer: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textFaint,
  },
});
