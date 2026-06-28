import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "none",
        gestureEnabled: false,
        contentStyle: {
          backgroundColor: "#f8f9fa",
        },
      }}
    >
      <Stack.Screen name="index" />
    </Stack>
  );
}
