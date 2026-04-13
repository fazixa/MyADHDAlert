import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@adhd_reminders';

export interface Reminder {
  id: string;
  title: string;
  note: string;
  scheduledTime: number; // ms timestamp
  notificationId: string;
  followUpIds: string[]; // repeat notifications until dismissed
}

export async function getReminders(): Promise<Reminder[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveReminders(reminders: Reminder[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(reminders));
}

export async function addReminder(reminder: Reminder): Promise<void> {
  const list = await getReminders();
  await saveReminders([...list, reminder]);
}

export async function deleteReminder(id: string): Promise<void> {
  const list = await getReminders();
  await saveReminders(list.filter(r => r.id !== id));
}

export async function getReminderById(id: string): Promise<Reminder | undefined> {
  const list = await getReminders();
  return list.find(r => r.id === id);
}
