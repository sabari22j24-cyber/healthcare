import { describe, expect, it } from 'vitest';
import type { Appointment, Note, Question } from '../type';
import { appDataReducer, createInitialAppDataState } from './appData';

const appointment: Appointment = {
  id: 'a1',
  title: 'Initial visit',
  date: '2030-05-01',
  time: '09:00',
  status: 'scheduled',
  location: 'Clinic',
  notes: '',
  reminderLeadTime: 'none',
};

const note: Note = {
  id: 'n1',
  title: 'Visit note',
  appointmentId: 'a1',
  content: 'Headache after lunch',
  createdAt: '2030-04-01T00:00:00.000Z',
  updatedAt: '2030-04-01T00:00:00.000Z',
};

const question: Question = {
  id: 'q1',
  text: 'Should I bring the test report?',
  category: 'tests',
  templateKey: 'tests',
  appointmentId: 'a1',
  createdAt: '2030-04-01T00:00:00.000Z',
  priority: 'normal',
  asked: false,
};

describe('app data flow', () => {
  it('supports appointment, note, and question create/edit/reassign/delete and clear', () => {
    let state = createInitialAppDataState();
    state = appDataReducer(state, { type: 'addAppointment', appointment });
    state = appDataReducer(state, { type: 'addNote', note });
    state = appDataReducer(state, { type: 'addQuestion', question });
    expect(state).toMatchObject({
      appointments: [appointment],
      notes: [note],
      questions: [question],
    });

    const editedAppointment = { ...appointment, location: 'New clinic' };
    const editedNote = { ...note, content: 'Headache after a meal' };
    const updatedQuestion = {
      ...question,
      appointmentId: 'a2',
      priority: 'high' as const,
      asked: true,
    };
    state = appDataReducer(state, {
      type: 'updateAppointment',
      appointment: editedAppointment,
    });
    state = appDataReducer(state, { type: 'updateNote', note: editedNote });
    state = appDataReducer(state, {
      type: 'updateQuestion',
      question: updatedQuestion,
    });
    expect(state).toMatchObject({
      appointments: [editedAppointment],
      notes: [editedNote],
      questions: [updatedQuestion],
    });

    state = appDataReducer(state, { type: 'deleteNote', noteId: 'n1' });
    state = appDataReducer(state, {
      type: 'deleteQuestion',
      questionId: 'q1',
    });
    state = appDataReducer(state, {
      type: 'deleteAppointment',
      appointmentId: 'a1',
    });
    expect(state).toEqual(createInitialAppDataState());

    state = appDataReducer(state, { type: 'addAppointment', appointment });
    state = appDataReducer(state, { type: 'clear' });
    expect(state).toEqual(createInitialAppDataState());
  });
});
