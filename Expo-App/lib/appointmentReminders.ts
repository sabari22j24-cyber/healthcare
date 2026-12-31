import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type {
  Appointment,
  AppointmentReminderLeadTime,
} from '../type';

type ScheduleReminderResult = {
  notificationId?: string;
  skipped: boolean;
};

const ANDROID_CHANNEL_ID = 'appointment-reminders';

export async function scheduleAppointmentReminder(
  appointment: Appointment,
  leadTime: AppointmentReminderLeadTime,
  previousNotificationId?: string,
): Promise<ScheduleReminderResult> {
  if (leadTime === 'none') {
    await cancelAppointmentReminder(previousNotificationId);
    return { skipped: false };
  }

  if (Platform.OS === 'web') {
    throw new Error('Local appointment reminders are available on iOS and Android.');
  }

  const appointmentDate = new Date(
    `${appointment.date}T${appointment.time}`,
  );
  if (!Number.isFinite(appointmentDate.getTime())) {
    throw new Error('The appointment date or time is invalid.');
  }

  const leadMilliseconds =
    leadTime === 'one-day' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
  const reminderDate = new Date(appointmentDate.getTime() - leadMilliseconds);

  if (reminderDate.getTime() <= Date.now()) {
    await cancelAppointmentReminder(previousNotificationId);
    return { skipped: true };
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Appointment reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) {
    permission = await Notifications.requestPermissionsAsync();
  }
  if (!permission.granted) {
    throw new Error('Notification permission was not granted.');
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Appointment reminder',
      body:
        leadTime === 'one-day'
          ? 'You have an appointment tomorrow.'
          : 'You have an appointment in one week.',
      data: { appointmentId: appointment.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
      ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
    },
  });

  try {
    await cancelAppointmentReminder(previousNotificationId);
  } catch (error) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    throw error;
  }

  return { notificationId, skipped: false };
}

export async function cancelAppointmentReminder(
  notificationId?: string,
): Promise<void> {
  if (notificationId) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }
}
