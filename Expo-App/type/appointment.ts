export type AppointmentStatus =
  | 'scheduled'
  | 'completed'
  | 'cancelled'
  | 'rescheduled';

export type AppointmentReminderLeadTime = 'none' | 'one-day' | 'one-week';

export type Appointment = {
  id: string;
  title: string;
  date: string;
  time: string;
  clinician?: string;
  location?: string;
  status: AppointmentStatus;
  notes?: string;
  reminderLeadTime?: AppointmentReminderLeadTime;
  reminderNotificationId?: string;
};
