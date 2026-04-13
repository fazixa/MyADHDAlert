// Import background task definition at module level — must happen before any notification fires
import '@/lib/background-notification';

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import RNCallKeep from 'react-native-callkeep';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  requestPermissions,
  registerBackgroundTask,
  scheduleAlert,
} from '@/lib/notifications';
import {
  setupCallKit,
  displayIncomingAlert,
  markAnswered,
  wasAnswered,
  clearCall,
  getAlertData,
} from '@/lib/callkit';

// Show notification banner even in foreground (CallKit handles the actual interrupt)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false, // CallKit handles the UI — suppress duplicate banner
    shouldPlaySound: false,
    shouldSetBadge: true,
    shouldShowBanner: false,
    shouldShowList: true,
  }),
});

export const unstable_settings = {
  anchor: '(tabs)',
};

type AlertData = { title: string; note: string; reminderId: string };

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();

  useEffect(() => {
    setupCallKit();
    requestPermissions();
    registerBackgroundTask();

    // --- Handle notification that opened the app from a killed state ---
    Notifications.getLastNotificationResponseAsync().then(response => {
      if (!response) return;
      const age = Date.now() - response.notification.date * 1000;
      if (age > 10_000) return; // ignore stale
      const { title, note, reminderId } = response.notification.request.content.data as AlertData;
      displayIncomingAlert(reminderId, { title, note, reminderId });
    });

    // --- Notification received in foreground → trigger CallKit immediately ---
    const receivedSub = Notifications.addNotificationReceivedListener(notification => {
      const { title, note, reminderId } = notification.request.content.data as AlertData;
      displayIncomingAlert(reminderId, { title, note, reminderId });
    });

    // --- User tapped notification while app was in background ---
    const tapSub = Notifications.addNotificationResponseReceivedListener(response => {
      const { title, note, reminderId } = response.notification.request.content.data as AlertData;
      displayIncomingAlert(reminderId, { title, note, reminderId });
    });

    // --- CallKit: user answered (acknowledged) ---
    const answerSub = RNCallKeep.addEventListener('answerCall', ({ callUUID }) => {
      markAnswered(callUUID);
      RNCallKeep.endCall(callUUID);
    });

    // --- CallKit: call ended ---
    // Fires for both answer AND decline. Check if it was answered to decide snooze.
    const endSub = RNCallKeep.addEventListener('endCall', ({ callUUID }) => {
      if (wasAnswered(callUUID)) {
        // Acknowledged — just clean up
        clearCall(callUUID);
      } else {
        // Declined — snooze for 1 hour
        const data = getAlertData(callUUID);
        clearCall(callUUID);
        if (data) {
          const snoozeDate = new Date(Date.now() + 60 * 60 * 1000);
          scheduleAlert(data.title, data.note, snoozeDate, `${data.reminderId}_snooze_${Date.now()}`);
        }
      }
    });

    return () => {
      receivedSub.remove();
      tapSub.remove();
      answerSub.remove();
      endSub.remove();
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
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}
