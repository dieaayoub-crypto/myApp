import * as Notifications from 'expo-notifications';

export type DailyReminderPeriod = 'morning' | 'evening';

const windows: Record<DailyReminderPeriod, { startHour: number; endHour: number }> = {
  morning: {
    startHour: 4,
    endHour: 11,
  },
  evening: {
    startHour: 16,
    endHour: 23,
  },
};

const contentByPeriod: Record<DailyReminderPeriod, { title: string; body: string }> = {
  morning: {
    title: 'أذكار الصباح',
    body: 'حان وقت أذكار الصباح، ابدأ يومك بذكر الله.',
  },
  evening: {
    title: 'أذكار المساء',
    body: 'حان وقت أذكار المساء، اختم يومك بالسكينة والذكر.',
  },
};

export async function requestReminderPermissions() {
  const current = await Notifications.getPermissionsAsync();

  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelScheduledReminder(notificationId: string | null) {
  if (!notificationId) {
    return null;
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    return null;
  }

  return null;
}

export async function scheduleDailyReminder(
  period: DailyReminderPeriod,
  hour: number,
  minute: number,
  existingNotificationId: string | null,
) {
  if (existingNotificationId) {
    await cancelScheduledReminder(existingNotificationId);
  }

  const content = contentByPeriod[period];

  return Notifications.scheduleNotificationAsync({
    content: {
      title: content.title,
      body: content.body,
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export function getPromptDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function shouldShowPeriodPrompt(
  period: DailyReminderPeriod,
  enabled: boolean,
  lastPromptDate: string | null,
  date = new Date(),
) {
  const hour = date.getHours();
  const window = windows[period];
  const inWindow = hour >= window.startHour && hour < window.endHour;

  if (!enabled || !inWindow) {
    return false;
  }

  return lastPromptDate !== getPromptDateKey(date);
}
