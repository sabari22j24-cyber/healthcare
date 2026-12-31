import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import * as Notifications from 'expo-notifications';
import type { Appointment, Note, Question } from '../type';
import { appDataReducer, createInitialAppDataState } from '../lib/appData';
import { readStorage, removeStorage, writeStorage } from '../lib/storage';

const SETTINGS_KEY = '@rainwater-planner/settings';

type StoredSettings = {
  notificationsEnabled: boolean;
};

type AppState = {
  notificationsEnabled: boolean;
  appointments: Appointment[];
  notes: Note[];
  questions: Question[];
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
  clearAllData: () => Promise<void>;
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (appointment: Appointment) => void;
  deleteAppointment: (appointmentId: string) => void;
  addNote: (note: Note) => void;
  updateNote: (note: Note) => void;
  deleteNote: (noteId: string) => void;
  addQuestion: (question: Question) => void;
  updateQuestion: (question: Question) => void;
  deleteQuestion: (questionId: string) => void;
};

const AppStateContext = createContext<AppState | null>(null);

type AppStateProviderProps = {
  children: ReactNode;
};

export function AppStateProvider({ children }: AppStateProviderProps) {
  const [notificationsEnabled, setNotificationsState] = useState(true);
  const [appData, dispatch] = useReducer(
    appDataReducer,
    undefined,
    createInitialAppDataState,
  );
  const { appointments, notes, questions } = appData;
  const settingsVersion = useRef(0);

  useEffect(() => {
    let active = true;
    const version = settingsVersion.current;

    void readStorage<StoredSettings>(SETTINGS_KEY).then((result) => {
      if (active && version === settingsVersion.current && result.ok && result.value) {
        setNotificationsState(result.value.notificationsEnabled);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const setNotificationsEnabled = async (enabled: boolean) => {
    settingsVersion.current += 1;
    const result = await writeStorage<StoredSettings>(SETTINGS_KEY, {
      notificationsEnabled: enabled,
    });
    if (!result.ok) {
      throw new Error(result.error);
    }
    setNotificationsState(enabled);
  };

  const clearAllData = async () => {
    settingsVersion.current += 1;
    const errors: string[] = [];

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      errors.push(
        error instanceof Error
          ? error.message
          : 'Could not cancel scheduled reminders',
      );
    }

    const storageResult = await removeStorage(SETTINGS_KEY);
    if (!storageResult.ok) {
      errors.push(storageResult.error);
    }

    dispatch({ type: 'clear' });
    setNotificationsState(true);

    if (errors.length > 0) {
      throw new Error(`Some data could not be removed: ${errors.join('; ')}`);
    }
  };

  const addAppointment = (appointment: Appointment) => {
    dispatch({ type: 'addAppointment', appointment });
  };

  const updateAppointment = (appointment: Appointment) => {
    dispatch({ type: 'updateAppointment', appointment });
  };

  const deleteAppointment = (appointmentId: string) => {
    dispatch({ type: 'deleteAppointment', appointmentId });
  };

  const addNote = (note: Note) => {
    dispatch({ type: 'addNote', note });
  };

  const updateNote = (note: Note) => {
    dispatch({ type: 'updateNote', note });
  };

  const deleteNote = (noteId: string) => {
    dispatch({ type: 'deleteNote', noteId });
  };

  const addQuestion = (question: Question) => {
    dispatch({ type: 'addQuestion', question });
  };

  const updateQuestion = (question: Question) => {
    dispatch({ type: 'updateQuestion', question });
  };

  const deleteQuestion = (questionId: string) => {
    dispatch({ type: 'deleteQuestion', questionId });
  };

  const value = useMemo<AppState>(
    () => ({
      notificationsEnabled,
      appointments,
      notes,
      questions,
      setNotificationsEnabled,
      clearAllData,
      addAppointment,
      updateAppointment,
      deleteAppointment,
      addNote,
      updateNote,
      deleteNote,
      addQuestion,
      updateQuestion,
      deleteQuestion,
    }),
    [notificationsEnabled, appointments, notes, questions],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppState {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return context;
}
