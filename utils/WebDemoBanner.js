import { View, Text, StyleSheet, Platform } from "react-native";

// 僅在網頁版顯示：說明此為改編過的展示版本
export default function WebDemoBanner() {
  if (Platform.OS !== "web") return null;
  return (
    <View style={styles.banner}>
      <Text style={styles.text}>
        🌐 網頁展示版（改編自 Emogo 手機 App）：資料僅存於你的瀏覽器；不支援影片錄製與推播通知，其餘流程與手機版相同。
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: "#FFF3CD", paddingVertical: 8, paddingHorizontal: 12 },
  text: { color: "#664d03", fontSize: 12, textAlign: "center" },
});
