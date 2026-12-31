import type {
  Appointment,
  AppointmentReminderLeadTime,
} from '../type';

export function getAppointmentReminderDate(
  appointment: Appointment,
  leadTime: AppointmentReminderLeadTime,
): Date | undefined {
  if (leadTime === 'none') {
    return undefined;
  }

  const appointmentDate = new Date(
    `${appointment.date}T${appointment.time}`,
  );
  if (!Number.isFinite(appointmentDate.getTime())) {
    throw new Error('The appointment date or time is invalid.');
  }

  const leadMilliseconds =
    leadTime === 'one-day' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
  return new Date(appointmentDate.getTime() - leadMilliseconds);
}
