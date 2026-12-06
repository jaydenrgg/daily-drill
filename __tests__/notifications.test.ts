import * as Notifications from 'expo-notifications';

import {
  cancelReminders,
  reminderBody,
  requestReminderPermission,
  scheduleDailyReminder,
} from '@/lib/notifications';

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(() => Promise.resolve()),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(() => Promise.resolve('id')),
  cancelAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve()),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
}));

const mocked = Notifications as jest.Mocked<typeof Notifications>;

beforeEach(() => jest.clearAllMocks());

describe('notifications', () => {
  it('schedules exactly one daily reminder, replacing any old one', async () => {
    await scheduleDailyReminder(20, 30, 4);
    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledWith({
      content: { title: 'Your daily drill is ready', body: reminderBody(4) },
      trigger: expect.objectContaining({ type: 'daily', hour: 20, minute: 30 }),
    });
  });

  it('does not re-prompt when permission is already granted', async () => {
    mocked.getPermissionsAsync.mockResolvedValue({ granted: true } as never);
    await expect(requestReminderPermission()).resolves.toBe(true);
    expect(mocked.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  it('prompts when permission is missing and reports a refusal', async () => {
    mocked.getPermissionsAsync.mockResolvedValue({ granted: false } as never);
    mocked.requestPermissionsAsync.mockResolvedValue({ granted: false } as never);
    await expect(requestReminderPermission()).resolves.toBe(false);
  });

  it('mentions the streak only when there is one', () => {
    expect(reminderBody(0)).not.toMatch(/streak alive/);
    expect(reminderBody(12)).toMatch(/12-day streak/);
  });

  it('cancels reminders', async () => {
    await cancelReminders();
    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalled();
  });
});
