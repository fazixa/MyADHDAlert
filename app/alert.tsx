import { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  Vibration,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getReminderById } from '@/lib/storage';
import { cancelAllAlerts } from '@/lib/notifications';

export default function AlertScreen() {
  const { title, note, reminderId } = useLocalSearchParams<{ title: string; note: string; reminderId: string }>();
  const router = useRouter();

  async function handleDismiss() {
    // Cancel all pending follow-up notifications so they stop firing
    if (reminderId) {
      const reminder = await getReminderById(reminderId);
      if (reminder) {
        await cancelAllAlerts(reminder.notificationId, reminder.followUpIds ?? []);
      }
    }
    router.back();
  }
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const flashAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Vibration.vibrate([0, 600, 150, 300, 150, 600]);

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    );

    const flash = Animated.loop(
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 0.88, duration: 700, useNativeDriver: true }),
        Animated.timing(flashAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );

    pulse.start();
    flash.start();

    return () => {
      pulse.stop();
      flash.stop();
      Vibration.cancel();
    };
  }, [pulseAnim, flashAnim]);

  return (
    <Animated.View style={[styles.container, { opacity: flashAnim }]}>
      <SafeAreaView style={styles.inner}>
        <View style={styles.content}>
          <Text style={styles.alertLabel}>⚠ ALERT ⚠</Text>
          <Animated.Text
            style={[styles.title, { transform: [{ scale: pulseAnim }] }]}
            adjustsFontSizeToFit
            numberOfLines={4}>
            {title}
          </Animated.Text>
          {note ? <Text style={styles.note}>{note}</Text> : null}
        </View>

        <Pressable
          style={({ pressed }) => [styles.dismissBtn, pressed && styles.dismissBtnPressed]}
          onPress={handleDismiss}>
          <Text style={styles.dismissBtnText}>I&apos;M ON IT ✓</Text>
        </Pressable>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#CC0000',
  },
  inner: {
    flex: 1,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingTop: 40,
  },
  alertLabel: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '800',
    letterSpacing: 6,
    marginBottom: 32,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 48,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    lineHeight: 56,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  note: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    marginTop: 24,
    lineHeight: 28,
    paddingHorizontal: 16,
  },
  dismissBtn: {
    margin: 24,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
    paddingVertical: 22,
    borderRadius: 18,
    alignItems: 'center',
  },
  dismissBtnPressed: {
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  dismissBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 3,
  },
});
