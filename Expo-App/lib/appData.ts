import type { Appointment, Note, Question } from '../type';

export type AppDataState = {
  appointments: Appointment[];
  notes: Note[];
  questions: Question[];
};

export type AppDataAction =
  | { type: 'addAppointment'; appointment: Appointment }
  | { type: 'updateAppointment'; appointment: Appointment }
  | { type: 'deleteAppointment'; appointmentId: string }
  | { type: 'addNote'; note: Note }
  | { type: 'updateNote'; note: Note }
  | { type: 'deleteNote'; noteId: string }
  | { type: 'addQuestion'; question: Question }
  | { type: 'updateQuestion'; question: Question }
  | { type: 'deleteQuestion'; questionId: string }
  | { type: 'clear' };

export function createInitialAppDataState(): AppDataState {
  return {
    appointments: [],
    notes: [],
    questions: [],
  };
}

export function appDataReducer(
  state: AppDataState,
  action: AppDataAction,
): AppDataState {
  switch (action.type) {
    case 'addAppointment':
      return {
        ...state,
        appointments: [...state.appointments, action.appointment],
      };
    case 'updateAppointment':
      return {
        ...state,
        appointments: state.appointments.map((item) =>
          item.id === action.appointment.id ? action.appointment : item,
        ),
      };
    case 'deleteAppointment':
      return {
        ...state,
        appointments: state.appointments.filter(
          (item) => item.id !== action.appointmentId,
        ),
      };
    case 'addNote':
      return { ...state, notes: [...state.notes, action.note] };
    case 'updateNote':
      return {
        ...state,
        notes: state.notes.map((item) =>
          item.id === action.note.id ? action.note : item,
        ),
      };
    case 'deleteNote':
      return {
        ...state,
        notes: state.notes.filter((item) => item.id !== action.noteId),
      };
    case 'addQuestion':
      return { ...state, questions: [...state.questions, action.question] };
    case 'updateQuestion':
      return {
        ...state,
        questions: state.questions.map((item) =>
          item.id === action.question.id ? action.question : item,
        ),
      };
    case 'deleteQuestion':
      return {
        ...state,
        questions: state.questions.filter(
          (item) => item.id !== action.questionId,
        ),
      };
    case 'clear':
      return createInitialAppDataState();
  }
}
