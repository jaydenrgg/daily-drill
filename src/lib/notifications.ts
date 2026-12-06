import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'daily-drill';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Daily reminder',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

/** Ask for permission if needed. Resolves to whether we may notify. */
export async function requestReminderPermission(): Promise<boolean> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export function reminderBody(streak: number): string {
  return streak > 0
    ? `Keep your ${streak}-day streak alive. Five questions, about two minutes.`
    : 'Five questions, about two minutes. Start a streak today.';
}

/**
 * Replace any scheduled reminder with one that repeats daily at hour:minute.
 * Local notifications work in Expo Go, so no push server is needed for the MVP.
 */
export async function scheduleDailyReminder(
  hour: number,
  minute: number,
  streak: number,
): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await ensureChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Your daily drill is ready', body: reminderBody(streak) },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
}

export async function cancelReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
