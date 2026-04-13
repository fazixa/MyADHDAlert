import { Platform } from 'react-native';
import RNCallKeep from 'react-native-callkeep';

export interface AlertData {
  title: string;
  note: string;
  reminderId: string;
}

// Keeps track of which calls were answered so endCall knows whether to snooze
const answeredCalls = new Set<string>();

// Stores reminder data keyed by call UUID so we can snooze on decline
const activeAlerts = new Map<string, AlertData>();

export function setupCallKit() {
  if (Platform.OS !== 'ios') return;
  try {
    RNCallKeep.setup({
      ios: {
        appName: 'MyADHDAlert',
        supportsVideo: false,
        maximumCallGroups: '1',
        maximumCallsPerCallGroup: '1',
      },
      android: {
        alertTitle: 'Permissions required',
        alertDescription: 'This app needs phone account permissions',
        cancelButton: 'Cancel',
        okButton: 'OK',
        additionalPermissions: [],
      },
    });
  } catch (e) {
    console.warn('[CallKit] Setup failed:', e);
  }
}

export function displayIncomingAlert(uuid: string, data: AlertData) {
  if (Platform.OS !== 'ios') return;
  activeAlerts.set(uuid, data);
  RNCallKeep.displayIncomingCall(uuid, data.title, data.title, 'generic', false);
}

export function markAnswered(uuid: string) {
  answeredCalls.add(uuid);
}

export function wasAnswered(uuid: string): boolean {
  return answeredCalls.has(uuid);
}

export function clearCall(uuid: string) {
  answeredCalls.delete(uuid);
  activeAlerts.delete(uuid);
}

export function getAlertData(uuid: string): AlertData | undefined {
  return activeAlerts.get(uuid);
}
