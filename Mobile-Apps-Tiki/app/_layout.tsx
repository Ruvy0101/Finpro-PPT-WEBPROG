import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" /> {/* Login tidak punya Tab Bar */}
      <Stack.Screen name="(tabs)" /> {/* Dashboard punya Tab Bar */}
    </Stack>
  );
}