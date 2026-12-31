export type AppointmentStatus =
  | 'scheduled'
  | 'completed'
  | 'cancelled'
  | 'rescheduled';

export type Appointment = {
  id: string;
  title: string;
  date: string;
  time: string;
  clinician?: string;
  location?: string;
  status: AppointmentStatus;
  notes?: string;
};
