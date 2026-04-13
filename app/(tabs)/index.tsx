import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { deleteReminder, getReminders, Reminder } from '@/lib/storage';

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function ReminderCard({
  reminder,
  onDelete,
}: {
  reminder: Reminder;
  onDelete: (id: string) => void;
}) {
  const isPast = reminder.scheduledTime < Date.now();

  function confirmDelete() {
    Alert.alert('Delete Alert', `Delete "${reminder.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(reminder.id) },
    ]);
  }

  return (
    <View style={[styles.card, isPast && styles.cardPast]}>
      <View style={styles.cardContent}>
        <Text style={[styles.cardTitle, isPast && styles.cardTitlePast]} numberOfLines={2}>
          {reminder.title}
        </Text>
        <Text style={[styles.cardTime, isPast && styles.cardTimePast]}>
          {isPast ? '⏰ ' : '🔔 '}
          {formatDate(reminder.scheduledTime)}
        </Text>
        {reminder.note ? (
          <Text style={styles.cardNote} numberOfLines={2}>
            {reminder.note}
          </Text>
        ) : null}
      </View>
      <Pressable style={styles.deleteBtn} onPress={confirmDelete} hitSlop={12}>
        <Text style={styles.deleteBtnText}>✕</Text>
      </Pressable>
    </View>
  );
}

export default function RemindersScreen() {
  const router = useRouter();
  const [reminders, setReminders] = useState<Reminder[]>([]);

  const loadReminders = useCallback(async () => {
    const list = await getReminders();
    list.sort((a, b) => a.scheduledTime - b.scheduledTime);
    setReminders(list);
  }, []);

  useFocusEffect(useCallback(() => { loadReminders(); }, [loadReminders]));

  async function handleDelete(id: string) {
    const reminder = reminders.find(r => r.id === id);
    if (reminder?.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(reminder.notificationId);
    }
    await deleteReminder(id);
    await loadReminders();
  }

  const upcoming = reminders.filter(r => r.scheduledTime >= Date.now());
  const past = reminders.filter(r => r.scheduledTime < Date.now());

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Alerts</Text>
        <Pressable style={styles.addBtn} onPress={() => router.push('/add-reminder')}>
          <Text style={styles.addBtnText}>+ New</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={reminders.length === 0 ? styles.emptyScroll : styles.list}>
        {reminders.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🔕</Text>
            <Text style={styles.emptyText}>No alerts set</Text>
            <Text style={styles.emptySubtext}>Tap &quot;+ New&quot; to create your first alert</Text>
          </View>
        )}

        {upcoming.length > 0 && (
          <>
            {past.length > 0 && <Text style={styles.sectionLabel}>Upcoming</Text>}
            {upcoming.map(r => (
              <ReminderCard key={r.id} reminder={r} onDelete={handleDelete} />
            ))}
          </>
        )}

        {past.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>Past</Text>
            {past.map(r => (
              <ReminderCard key={r.id} reminder={r} onDelete={handleDelete} />
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#222',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  addBtn: {
    backgroundColor: '#CC0000',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  list: {
    padding: 16,
  },
  emptyScroll: {
    flex: 1,
  },
  sectionLabel: {
    color: '#555',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 8,
  },
  card: {
    backgroundColor: '#181818',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#CC0000',
  },
  cardPast: {
    borderLeftColor: '#333',
    opacity: 0.5,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 5,
  },
  cardTitlePast: {
    color: '#777',
  },
  cardTime: {
    color: '#CC0000',
    fontSize: 13,
    fontWeight: '500',
  },
  cardTimePast: {
    color: '#444',
  },
  cardNote: {
    color: '#555',
    fontSize: 13,
    marginTop: 5,
  },
  deleteBtn: {
    paddingLeft: 12,
  },
  deleteBtnText: {
    color: '#444',
    fontSize: 18,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 100,
  },
  emptyIcon: {
    fontSize: 72,
    marginBottom: 20,
  },
  emptyText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtext: {
    color: '#555',
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
