import { Stack } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { AppStateProvider } from '../context/AppStateContext';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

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
