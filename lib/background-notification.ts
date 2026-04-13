// This file MUST be imported at app startup (in _layout.tsx).
// TaskManager.defineTask must run at module level — not inside components or functions.
import * as TaskManager from 'expo-task-manager';
import { displayIncomingAlert } from './callkit';

export const BACKGROUND_NOTIFICATION_TASK = 'ADHD_BACKGROUND_NOTIFICATION';

TaskManager.defineTask(
  BACKGROUND_NOTIFICATION_TASK,
  async ({ data, error }: TaskManager.TaskManagerTaskBody<Record<string, unknown>>) => {
    if (error) {
      console.warn('[BackgroundTask] Error:', error);
      return;
    }

    const notification = (data as any)?.notification;
    if (!notification) return;

    const { title, note, reminderId } = (notification.request?.content?.data ?? {}) as {
      title?: string;
      note?: string;
      reminderId?: string;
    };

    if (!title || !reminderId) return;

    displayIncomingAlert(reminderId, { title, note: note ?? '', reminderId });
  },
);
