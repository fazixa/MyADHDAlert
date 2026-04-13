import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { requestPermissions } from '@/lib/notifications';

// Must be set at module level, before any notification fires
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const unstable_settings = {
  anchor: '(tabs)',
};

type AlertData = { title: string; note: string; reminderId: string };

function navigateToAlert(router: ReturnType<typeof useRouter>, data: AlertData) {
  router.push({ pathname: '/alert', params: data });
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();

  useEffect(() => {
    requestPermissions();

    // App opened by tapping notification (killed or background) — only act on recent ones
    Notifications.getLastNotificationResponseAsync().then(response => {
      if (!response) return;
      const age = Date.now() - response.notification.date * 1000;
      if (age > 10_000) return;
      const data = response.notification.request.content.data as AlertData;
      navigateToAlert(router, data);
    });

    // Notification tapped while app is in background
    const tapSub = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data as AlertData;
      navigateToAlert(router, data);
    });

    // Notification received while app is on screen → show red screen immediately
    const receivedSub = Notifications.addNotificationReceivedListener(notification => {
      const data = notification.request.content.data as AlertData;
      navigateToAlert(router, data);
    });

    return () => {
      tapSub.remove();
      receivedSub.remove();
    };
  }, [router]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="add-reminder"
          options={{
            presentation: 'modal',
            title: 'New Alert',
            headerStyle: { backgroundColor: '#0a0a0a' },
            headerTintColor: '#fff',
          }}
        />
        <Stack.Screen
          name="alert"
          options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }}
        />
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}
