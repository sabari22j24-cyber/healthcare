import { describe, expect, it } from 'vitest';
import type { Appointment, Question } from '../type';
import {
  getNextAppointment,
  getQuestionsForAppointment,
  reassignQuestion,
  sortAppointmentsSoonestFirst,
} from './appointmentGrouping';

function appointment(
  id: string,
  date: string,
  status: Appointment['status'] = 'scheduled',
): Appointment {
  return {
    id,
    date,
    time: '10:00',
    status,
    title: id,
    location: '',
    notes: '',
    reminderLeadTime: 'none',
  };
}

describe('appointment grouping', () => {
  it('sorts without mutating and selects the earliest valid scheduled appointment', () => {
    const appointments = [
      appointment('later', '2030-04-04'),
      appointment('cancelled', '2030-04-01', 'cancelled'),
      appointment('completed', '2030-04-02', 'completed'),
      appointment('soonest', '2030-04-03', 'rescheduled'),
      appointment('invalid', 'not-a-date'),
    ];

    expect(sortAppointmentsSoonestFirst(appointments).map((item) => item.id))
      .toEqual(['cancelled', 'completed', 'soonest', 'later', 'invalid']);
    expect(getNextAppointment(appointments, Date.parse('2030-04-01T00:00')))
      .toMatchObject({ id: 'soonest' });
    expect(appointments[0].id).toBe('later');
  });

  it('returns no next appointment when all appointments are past or inactive', () => {
    expect(
      getNextAppointment(
        [
          appointment('past', '2020-01-01'),
          appointment('cancelled', '2030-01-01', 'cancelled'),
        ],
        Date.parse('2030-01-01T00:00'),
      ),
    ).toBeUndefined();
  });

  it('filters assigned questions and reassigns without mutating the source', () => {
    const questions: Question[] = [
      {
        id: 'q1',
        text: 'Review medicine list',
        category: 'medicine',
        createdAt: '2030-01-01',
        appointmentId: 'a1',
        priority: 'high',
        asked: false,
      },
      {
        id: 'q2',
        text: 'Ask about meals',
        category: 'diet',
        createdAt: '2030-01-01',
        appointmentId: 'a2',
        priority: 'normal',
        asked: true,
      },
    ];

    expect(getQuestionsForAppointment(questions, 'a1')).toEqual([questions[0]]);
    expect(reassignQuestion(questions[0], 'a2')).toMatchObject({
      id: 'q1',
      appointmentId: 'a2',
    });
    expect(questions[0].appointmentId).toBe('a1');
  });
});
