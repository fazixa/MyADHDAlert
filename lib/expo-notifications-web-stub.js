// expo-notifications has no web support. This stub prevents crashes when
// the web bundler tries to load it.
const noop = () => {};
const noopAsync = async () => {};
const noopSub = { remove: noop };

module.exports = {
  setNotificationHandler: noop,
  requestPermissionsAsync: async () => ({ status: 'denied', granted: false }),
  scheduleNotificationAsync: async () => '',
  cancelScheduledNotificationAsync: noopAsync,
  cancelAllScheduledNotificationsAsync: noopAsync,
  getAllScheduledNotificationsAsync: async () => [],
  getLastNotificationResponseAsync: async () => null,
  addNotificationResponseReceivedListener: () => noopSub,
  addNotificationReceivedListener: () => noopSub,
  addPushTokenListener: () => noopSub,
  SchedulableTriggerInputTypes: { DATE: 'date', CALENDAR: 'calendar', TIME_INTERVAL: 'timeInterval' },
  AndroidImportance: { MAX: 5, HIGH: 4, DEFAULT: 3, LOW: 2, MIN: 1 },
};
