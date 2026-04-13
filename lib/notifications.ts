import * as Notifications from 'expo-notifications';

export async function requestPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
      allowCriticalAlerts: true, // bypasses silent mode + Do Not Disturb
    },
  });
  return status === 'granted';
}

export async function scheduleAlert(
  title: string,
  note: string,
  date: Date,
  reminderId: string,
): Promise<{ notificationId: string; followUpIds: string[] }> {
  // Main notification
  const notificationId = await Notifications.scheduleNotificationAsync({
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

  // Follow-up every 1 minute for 5 minutes if not dismissed
  const followUpIds: string[] = [];
  for (let i = 1; i <= 5; i++) {
    const followUpDate = new Date(date.getTime() + i * 60 * 1000);
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `🚨 STILL WAITING (${i}/5)`,
        body: title,
        data: { reminderId, title, note },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: followUpDate,
      },
    });
    followUpIds.push(id);
  }

  return { notificationId, followUpIds };
}

export async function cancelAllAlerts(
  notificationId: string,
  followUpIds: string[],
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId).catch(() => {});
  await Promise.all(
    followUpIds.map(id =>
      Notifications.cancelScheduledNotificationAsync(id).catch(() => {}),
    ),
  );
}
