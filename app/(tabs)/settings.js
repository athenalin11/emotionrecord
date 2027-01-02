import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from "react-native";
import Alert from "../../utils/alert";
import { colors, shadow } from "../../utils/theme";
import { useState, useEffect } from "react";
import { exportAllData, exportSentimentData, exportVlogData, exportGpsData } from "../../utils/exportData";
import { clearAllData, getAllSentimentRecords, getAllVlogRecords, getAllGpsRecords } from "../../utils/database";
import { 
  scheduleDailyNotifications, 
  cancelAllNotifications, 
  sendTestNotification,
  getScheduledNotifications 
} from "../../utils/notifications";

export default function SettingsScreen() {
  const [stats, setStats] = useState({
    sentiment: 0,
    vlog: 0,
    gps: 0,
  });
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    loadStats();
    loadNotificationStatus();
  }, []);

  const loadStats = () => {
    setStats({
      sentiment: getAllSentimentRecords().length,
      vlog: getAllVlogRecords().length,
      gps: getAllGpsRecords().length,
    });
  };

  const loadNotificationStatus = async () => {
    const notifications = await getScheduledNotifications();
    setNotificationCount(notifications.length);
  };

  const handleExportAll = async () => {
    try {
      console.log('🔄 Starting export...');
      const success = await exportAllData();
      if (success) {
        Alert.alert('✅ Success', 'Data exported and ready to share\n\nFile name: emogo_exported_data.json');
      } else {
        Alert.alert('⚠️ Notice', 'Sharing is unavailable, but the data was saved to the device');
      }
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('❌ Failed', `Data export failed:\n${error.message}`);
    }
  };

  const handleExportSentiment = async () => {
    const success = await exportSentimentData();
    if (success) {
      Alert.alert('Success', 'Mood survey data exported');
    }
  };

  const handleExportVlog = async () => {
    const success = await exportVlogData();
    if (success) {
      Alert.alert('Success', 'Video data exported');
    }
  };

  const handleExportGps = async () => {
    const success = await exportGpsData();
    if (success) {
      Alert.alert('Success', 'GPS data exported');
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Confirm Delete',
      'Delete all data? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            clearAllData();
            loadStats();
            Alert.alert('Done', 'All data has been deleted');
          },
        },
      ]
    );
  };

  const handleTestNotification = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Web Demo', 'Push notifications are not supported in the web version. They are available in the mobile app.');
      return;
    }
    await sendTestNotification();
    Alert.alert('Test Notification', 'A test notification will appear in 2 seconds');
  };

  const handleSetupNotifications = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Web Demo', 'Push notifications are not supported in the web version. The mobile app sends reminders daily at 10:00, 15:00 and 20:00.');
      return;
    }
    await scheduleDailyNotifications();
    await loadNotificationStatus();
    Alert.alert('Done', 'Daily reminders set (10:00, 15:00, 20:00)');
  };

  const handleCancelNotifications = async () => {
    await cancelAllNotifications();
    await loadNotificationStatus();
    Alert.alert('Done', 'All notifications cancelled');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>⚙️ Settings</Text>

        {/* 資料統計 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Statistics</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Mood survey records</Text>
              <Text style={styles.statValue}>{stats.sentiment}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Video records</Text>
              <Text style={styles.statValue}>{stats.vlog}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>GPS records</Text>
              <Text style={styles.statValue}>{stats.gps}</Text>
            </View>
          </View>
        </View>

        {/* 資料匯出 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📤 Export Data</Text>
          <TouchableOpacity style={styles.button} onPress={handleExportAll}>
            <Text style={styles.buttonText}>Export all data</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonSecondary} onPress={handleExportSentiment}>
            <Text style={styles.buttonSecondaryText}>Export mood surveys only</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonSecondary} onPress={handleExportVlog}>
            <Text style={styles.buttonSecondaryText}>Export video records only</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonSecondary} onPress={handleExportGps}>
            <Text style={styles.buttonSecondaryText}>Export GPS records only</Text>
          </TouchableOpacity>
        </View>

        {/* 通知設定 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔔 Notifications</Text>
          <Text style={styles.infoText}>
            Scheduled notifications: {notificationCount}
          </Text>
          <TouchableOpacity style={styles.button} onPress={handleSetupNotifications}>
            <Text style={styles.buttonText}>Set up daily reminders</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonSecondary} onPress={handleTestNotification}>
            <Text style={styles.buttonSecondaryText}>Send test notification</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonSecondary} onPress={handleCancelNotifications}>
            <Text style={styles.buttonSecondaryText}>Cancel all notifications</Text>
          </TouchableOpacity>
        </View>

        {/* 危險區域 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚠️ Danger Zone</Text>
          <TouchableOpacity style={styles.dangerButton} onPress={handleClearData}>
            <Text style={styles.dangerButtonText}>Delete all data</Text>
          </TouchableOpacity>
        </View>

        {/* 關於 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ About</Text>
          <Text style={styles.aboutText}>Emogo - Experience Sampling App</Text>
          <Text style={styles.aboutText}>Version 1.0.0</Text>
          <Text style={styles.aboutText}>
            Collects structured and unstructured active/passive data
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 20,
    maxWidth: 720,
    width: "100%",
    alignSelf: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "300",
    letterSpacing: 1,
    marginBottom: 24,
    color: colors.text,
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...shadow,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 12,
    color: colors.text,
  },
  statsContainer: {
    marginTop: 8,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSoft,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  buttonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "500",
  },
  buttonSecondary: {
    backgroundColor: colors.secondary,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  buttonSecondaryText: {
    color: "white",
    fontSize: 14,
    fontWeight: "500",
  },
  dangerButton: {
    backgroundColor: colors.danger,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
  },
  dangerButtonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "500",
  },
  infoText: {
    fontSize: 14,
    color: colors.textSoft,
    marginBottom: 12,
  },
  aboutText: {
    fontSize: 14,
    color: colors.textSoft,
    marginBottom: 4,
  },
});
