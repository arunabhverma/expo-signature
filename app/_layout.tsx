import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "react-native";
import "react-native-reanimated";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: "minimal",
          headerTransparent: true,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen
          name="record-signature"
          options={{ headerTitle: "Record" }}
        />
        <Stack.Screen name="play-signature" options={{ headerTitle: "Play" }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
