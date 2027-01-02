import { Stack } from "expo-router";
import WebDemoBanner from "../utils/WebDemoBanner";
import { colors } from "../utils/theme";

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
