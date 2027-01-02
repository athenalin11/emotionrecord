import { View, Text, StyleSheet, Platform } from "react-native";

// Web only: explains that this is an adapted demo version
export default function WebDemoBanner() {
  if (Platform.OS !== "web") return null;
  return (
    <View style={styles.banner}>
      <Text style={styles.text}>
        🌐 Web demo (adapted from the Emogo mobile app): data is stored only in your browser. Video uses your webcam; push notifications are not supported. Everything else works as on mobile.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: "#ECE5D8", paddingVertical: 8, paddingHorizontal: 12 },
  text: { color: "#6E6558", fontSize: 12, textAlign: "center" },
});
