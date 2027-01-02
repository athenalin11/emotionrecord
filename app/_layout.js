import { Stack, useRouter } from "expo-router";
import { Text, TouchableOpacity } from "react-native";
import WebDemoBanner from "../utils/WebDemoBanner";
import { colors } from "../utils/theme";

// Goes back if possible, otherwise to Home (e.g. when the page was opened directly)
function CloseButton({ label }) {
  const router = useRouter();
  return (
    <TouchableOpacity
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      style={{ paddingHorizontal: 12, paddingVertical: 6 }}
    >
      <Text style={{ color: colors.textSoft, fontSize: 15 }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function RootLayout() {
  return (
    <>
      <WebDemoBanner />
      {/* Root stack controls screen transitions for the whole app */}
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTitleStyle: { color: colors.text, fontWeight: "600" },
          headerTintColor: colors.textSoft,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        {/* The (tabs) group is one Stack screen with its own tab navigator */}
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false }}
        />
        {/* Record screen for creating new entries */}
        <Stack.Screen
          name="record"
          options={{ 
            title: "New Entry",
            headerBackTitle: "Back",
          }}
        />
        {/* History screen for viewing past records */}
        <Stack.Screen
          name="history"
          options={{ 
            title: "History",
            headerBackTitle: "Back",
            headerLeft: () => <CloseButton label="← Back" />,
            headerRight: () => <CloseButton label="✕" />,
          }}
        />
        {/* This screen is pushed on top of tabs when you navigate to /details */}
        <Stack.Screen
          name="details"
          options={{ title: "Details" }}
        />
      </Stack>
    </>
  );
}
