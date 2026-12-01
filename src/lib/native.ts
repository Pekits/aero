import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

export const haptic = {
  light: () => {
    if (!isWeb) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  medium: () => {
    if (!isWeb) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  },
  select: () => {
    if (!isWeb) Haptics.selectionAsync().catch(() => {});
  },
  success: () => {
    if (!isWeb) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
  error: () => {
    if (!isWeb) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  },
};

const REMINDER_CHANNEL = 'reminders';

/**
 * One-time notification setup (native only): show reminders while the app is open, and an Android
 * channel whose content is hidden on the lock screen (only "Aero" / the discreet title appears).
 */
export async function configureNotifications() {
  if (isWeb) return;
  const Notifications = await import('expo-notifications');
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL, {
      name: 'Recordatorios',
      importance: Notifications.AndroidImportance.DEFAULT,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
      showBadge: false,
    });
  }
}

/**
 * Daily reminder scheduling. Notifications are native-only; on web this is a no-op
 * that reports `unsupported` so the UI can explain it.
 */
export async function scheduleDailyReminder(opts: { hour: number; minute: number; title: string; body: string }): Promise<'ok' | 'denied' | 'unsupported'> {
  if (isWeb) return 'unsupported';
  const Notifications = await import('expo-notifications');
  const current = await Notifications.getPermissionsAsync();
  let granted = current.granted;
  if (!granted && current.canAskAgain) granted = (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return 'denied';
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: { title: opts.title, body: opts.body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: opts.hour, minute: opts.minute, channelId: REMINDER_CHANNEL },
  });
  return 'ok';
}

export async function cancelReminders() {
  if (isWeb) return;
  const Notifications = await import('expo-notifications');
  await Notifications.cancelAllScheduledNotificationsAsync();
}
