import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { addReminder } from '@/lib/storage';
import { scheduleAlert } from '@/lib/notifications';

function defaultDate() {
  const d = new Date();
  d.setMinutes(d.getMinutes() + 30, 0, 0); // 30 mins from now, clean seconds
  return d;
}

export default function AddReminderScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(defaultDate);

  async function handleSave() {
    if (!title.trim()) {
      Alert.alert('Missing task', 'What do you need to be reminded about?');
      return;
    }
    if (date <= new Date()) {
      Alert.alert('Invalid time', 'Please pick a future date and time.');
      return;
    }

    const id = Date.now().toString();
    const { notificationId, followUpIds } = await scheduleAlert(title.trim(), note.trim(), date, id);
    await addReminder({
      id,
      title: title.trim(),
      note: note.trim(),
      scheduledTime: date.getTime(),
      notificationId,
      followUpIds,
    });

    router.back();
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>What do you need to do?</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="e.g. Take medication"
            placeholderTextColor="#444"
            value={title}
            onChangeText={setTitle}
            autoFocus
            returnKeyType="done"
            maxLength={120}
          />

          <Text style={styles.label}>Note (optional)</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="Any extra details..."
            placeholderTextColor="#444"
            value={note}
            onChangeText={setNote}
            multiline
            maxLength={200}
          />

          <Text style={styles.label}>When?</Text>
          <DateTimePicker
            value={date}
            mode="datetime"
            display="spinner"
            onChange={(_, selected) => selected && setDate(selected)}
            minimumDate={new Date()}
            textColor="#fff"
            themeVariant="dark"
            style={styles.picker}
          />

          <Pressable style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Set Alert 🚨</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  label: {
    color: '#666',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 24,
    marginBottom: 8,
  },
  titleInput: {
    backgroundColor: '#181818',
    color: '#fff',
    fontSize: 18,
    padding: 16,
    borderRadius: 12,
  },
  noteInput: {
    backgroundColor: '#181818',
    color: '#fff',
    fontSize: 16,
    padding: 16,
    borderRadius: 12,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  picker: {
    marginHorizontal: -8,
  },
  saveBtn: {
    backgroundColor: '#CC0000',
    padding: 18,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 32,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});
