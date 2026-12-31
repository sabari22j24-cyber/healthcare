import { Stack } from 'expo-router';
import { AppStateProvider } from '../context/AppStateContext';

export default function RootLayout() {
  return (
    <AppStateProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="appointment/[id]" />
      </Stack>
    </AppStateProvider>
  );
}
