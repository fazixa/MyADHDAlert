import * as Notifications from 'expo-notifications';
import { BACKGROUND_NOTIFICATION_TASK } from './background-notification';

export async function requestPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
      allowCriticalAlerts: true,
    },
  });
  return status === 'granted';
}

export async function registerBackgroundTask(): Promise<void> {
  try {
    await Notifications.registerTaskAsync(BACKGROUND_NOTIFICATION_TASK);
  } catch (e) {
    console.warn('[Notifications] Background task registration failed:', e);
  }
}

export async function scheduleAlert(
  title: string,
  note: string,
  date: Date,
  reminderId: string,
): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: '🚨 MyADHDAlert',
      body: title,
      data: { reminderId, title, note },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
    },
  });
}

export async function cancelAlert(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}
