import { describe, expect, it } from 'vitest';
import type { Appointment } from '../type';
import { getAppointmentReminderDate } from './reminderDates';

const appointment: Appointment = {
  id: 'a1',
  title: 'Checkup',
  date: '2030-06-15',
  time: '12:30',
  status: 'scheduled',
  location: '',
  notes: '',
  reminderLeadTime: 'none',
};

describe('appointment reminder dates', () => {
  it('calculates one-day and one-week reminders and skips disabled reminders', () => {
    const appointmentTimestamp = new Date(
      `${appointment.date}T${appointment.time}`,
    ).getTime();
    expect(
      getAppointmentReminderDate(appointment, 'one-day')?.getTime(),
    ).toBe(appointmentTimestamp - 24 * 60 * 60 * 1000);
    expect(
      getAppointmentReminderDate(appointment, 'one-week')?.getTime(),
    ).toBe(appointmentTimestamp - 7 * 24 * 60 * 60 * 1000);
    expect(getAppointmentReminderDate(appointment, 'none')).toBeUndefined();
  });

  it('rejects invalid appointment date/time values', () => {
    expect(() =>
      getAppointmentReminderDate(
        { ...appointment, date: 'not-a-date' },
        'one-day',
      ),
    ).toThrow('The appointment date or time is invalid.');
  });
});
