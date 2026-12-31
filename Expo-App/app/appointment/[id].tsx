import { useEffect, useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Alert,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import {
  AppButton,
  AppCard,
  AppInput,
  QuestionTrackingControls,
} from '../../components';
import { useAppState } from '../../context';
import { colors, font, spacing } from '../../theme';
import type {
  Appointment,
  AppointmentReminderLeadTime,
  Note,
} from '../../type';
import {
  matchQuestionTemplates,
  toQuestion,
} from '../../lib/questionTemplates';
import {
  cancelAppointmentReminder,
  scheduleAppointmentReminder,
} from '../../lib/appointmentReminders';

const reminderOptions: {
  value: AppointmentReminderLeadTime;
  label: string;
}[] = [
  { value: 'none', label: 'None' },
  { value: 'one-day', label: '1 day before' },
  { value: 'one-week', label: '1 week before' },
];

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    appointments,
    notes,
    questions,
    updateAppointment,
    deleteAppointment,
    addNote,
    updateNote,
    deleteNote,
    addQuestion,
    updateQuestion,
    deleteQuestion,
  } = useAppState();
  const appointment = appointments.find((item) => item.id === id);
  const [editing, setEditing] = useState(false);
  const [doctor, setDoctor] = useState(appointment?.clinician ?? '');
  const [selectedDate, setSelectedDate] = useState(
    appointment ? new Date(`${appointment.date}T${appointment.time}`) : new Date(),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedReminder, setSelectedReminder] =
    useState<AppointmentReminderLeadTime>(
      appointment?.reminderLeadTime ?? 'none',
    );
  const [error, setError] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteError, setNoteError] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteTitle, setEditNoteTitle] = useState('');
  const [editNoteContent, setEditNoteContent] = useState('');
  const [selectedSuggestionKey, setSelectedSuggestionKey] = useState<string | null>(null);
  const [suggestionDraft, setSuggestionDraft] = useState('');
  const [customQuestionDraft, setCustomQuestionDraft] = useState('');
  const [customQuestionError, setCustomQuestionError] = useState('');
  const [editingCustomQuestionId, setEditingCustomQuestionId] = useState<string | null>(null);
  const [editingCustomQuestionDraft, setEditingCustomQuestionDraft] = useState('');
  const [now, setNow] = useState(0);

  useEffect(() => {
    const initialTimer = setTimeout(() => setNow(Date.now()), 0);
    const refreshTimer = setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(refreshTimer);
    };
  }, []);

  const linkedNotes = useMemo(
    () =>
      appointment
        ? notes.filter((note) => note.appointmentId === appointment.id)
        : [],
    [notes, appointment],
  );
  const matchedTemplates = useMemo(
    () =>
      matchQuestionTemplates(
        linkedNotes
          .map((note) => `${note.title} ${note.content}`)
          .join(' '),
      ),
    [linkedNotes],
  );
  const nextAppointment = useMemo(() => {
    return [...appointments]
      .sort((first, second) =>
        `${first.date}T${first.time}`.localeCompare(
          `${second.date}T${second.time}`,
        ),
      )
      .find((item) => {
        const timestamp = new Date(`${item.date}T${item.time}`).getTime();
        return Number.isFinite(timestamp) && timestamp >= now;
      }) ?? [...appointments].sort((first, second) =>
        `${first.date}T${first.time}`.localeCompare(
          `${second.date}T${second.time}`,
        ),
      )[0];
  }, [appointments, now]);
  const appointmentQuestions = questions.filter(
    (question) =>
      question.appointmentId === (nextAppointment?.id ?? appointment?.id),
  );

  if (!appointment) {
    return (
      <View style={styles.screen}>
        <View style={styles.content}>
          <Text style={styles.title}>Appointment unavailable</Text>
          <AppButton title="Back" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  const saveAppointment = async () => {
    if (!doctor.trim()) {
      setError('Enter a doctor name.');
      return;
    }

    const date = [
      selectedDate.getFullYear(),
      `${selectedDate.getMonth() + 1}`.padStart(2, '0'),
      `${selectedDate.getDate()}`.padStart(2, '0'),
    ].join('-');
    const time = selectedDate.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const updatedAppointment: Appointment = {
      ...appointment,
      title: `Appointment with ${doctor.trim()}`,
      clinician: doctor.trim(),
      date,
      time,
    };

    try {
      const reminder = await scheduleAppointmentReminder(
        updatedAppointment,
        selectedReminder,
        appointment.reminderNotificationId,
      );
      updateAppointment({
        ...updatedAppointment,
        reminderLeadTime: reminder.skipped ? 'none' : selectedReminder,
        reminderNotificationId: reminder.notificationId,
      });
      if (reminder.skipped) {
        Alert.alert(
          'Appointment updated',
          'The selected reminder time has already passed, so no reminder was scheduled.',
        );
      }
    } catch (scheduleError) {
      const message =
        scheduleError instanceof Error
          ? scheduleError.message
          : 'Unable to update the appointment reminder.';
      setError(message);
      Alert.alert('Reminder not updated', message);
      return;
    }

    setError('');
    setEditing(false);
  };

  const confirmSave = () => {
    Alert.alert(
      'Save changes?',
      'Update this appointment with the new details?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Save', onPress: () => void saveAppointment() },
      ],
    );
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete appointment?',
      'This appointment will be removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => void removeAppointment(),
        },
      ],
    );
  };

  const removeAppointment = async () => {
    try {
      await cancelAppointmentReminder(appointment.reminderNotificationId);
      deleteAppointment(appointment.id);
      router.back();
    } catch (removeError) {
      const message =
        removeError instanceof Error
          ? removeError.message
          : 'Unable to cancel the appointment reminder.';
      Alert.alert('Appointment not deleted', message);
    }
  };

  const onDateChange = (
    _event: DateTimePickerEvent,
    date?: Date,
  ) => {
    if (Platform.OS !== 'ios') setShowDatePicker(false);
    if (date) {
      const next = new Date(selectedDate);
      next.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      setSelectedDate(next);
    }
  };

  const onTimeChange = (
    _event: DateTimePickerEvent,
    time?: Date,
  ) => {
    if (Platform.OS !== 'ios') setShowTimePicker(false);
    if (time) {
      const next = new Date(selectedDate);
      next.setHours(time.getHours(), time.getMinutes(), 0, 0);
      setSelectedDate(next);
    }
  };

  const addVisitNote = () => {
    if (!noteTitle.trim() || !noteContent.trim()) {
      setNoteError('Enter a title and short visit note.');
      return;
    }

    const now = new Date().toISOString();
    const note: Note = {
      id: `note-${now}-${notes.length}`,
      title: noteTitle.trim(),
      content: noteContent.trim(),
      createdAt: now,
      appointmentId: appointment.id,
    };

    addNote(note);
    setNoteTitle('');
    setNoteContent('');
    setNoteError('');
  };

  const beginEditingNote = (note: Note) => {
    setEditingNoteId(note.id);
    setEditNoteTitle(note.title);
    setEditNoteContent(note.content);
    setNoteError('');
  };

  const saveEditedNote = (note: Note) => {
    if (!editNoteTitle.trim() || !editNoteContent.trim()) {
      setNoteError('Enter a title and short visit note.');
      return;
    }

    updateNote({
      ...note,
      title: editNoteTitle.trim(),
      content: editNoteContent.trim(),
      updatedAt: new Date().toISOString(),
    });
    setEditingNoteId(null);
    setNoteError('');
  };

  const confirmSaveNote = (note: Note) => {
    Alert.alert(
      'Save note changes?',
      'Update this visit note?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Save', onPress: () => saveEditedNote(note) },
      ],
    );
  };

  const confirmDeleteNote = (note: Note) => {
    Alert.alert(
      'Delete visit note?',
      'This note will be removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteNote(note.id);
            if (editingNoteId === note.id) {
              setEditingNoteId(null);
            }
          },
        },
      ],
    );
  };

  const beginSuggestion = (key: string, text: string) => {
    setSelectedSuggestionKey(key);
    setSuggestionDraft(text);
  };

  const saveSuggestion = (
    key: string,
    category: string,
    originalText: string,
  ) => {
    const editedText = suggestionDraft.trim();
    if (!editedText) {
      setError('Enter a question before saving.');
      return;
    }

    const existing = questions.find(
      (question) =>
        question.appointmentId === (nextAppointment?.id ?? appointment.id) &&
        (question.templateKey === key ||
          (question.text === originalText && question.category === category)),
    );

    if (existing) {
      updateQuestion({
        ...existing,
        text: editedText,
      });
    } else {
      addQuestion(
        toQuestion(
          editedText,
          category,
          nextAppointment?.id ?? appointment.id,
          key,
        ),
      );
    }

    setSelectedSuggestionKey(key);
    setError('');
  };

  const addCustomQuestion = () => {
    const text = customQuestionDraft.trim();
    if (!text) {
      setCustomQuestionError('Enter a question.');
      return;
    }

    addQuestion(
      toQuestion(text, 'custom', nextAppointment?.id ?? appointment.id),
    );
    setCustomQuestionDraft('');
    setCustomQuestionError('');
  };

  const saveCustomQuestion = (questionId: string) => {
    const text = editingCustomQuestionDraft.trim();
    if (!text) {
      setCustomQuestionError('Enter a question.');
      return;
    }

    const question = questions.find((item) => item.id === questionId);
    if (question) {
      updateQuestion({ ...question, text });
    }
    setEditingCustomQuestionId(null);
    setEditingCustomQuestionDraft('');
    setCustomQuestionError('');
  };

  const reassignQuestion = (questionId: string, targetId: string) => {
    const question = questions.find((item) => item.id === questionId);
    if (question) {
      updateQuestion({ ...question, appointmentId: targetId });
    }
  };

  const shareQuestionList = async () => {
    if (appointmentQuestions.length === 0) {
      return;
    }

    const appointmentLabel = nextAppointment
      ? `${nextAppointment.date} at ${nextAppointment.time}`
      : appointment.title;
    const list = appointmentQuestions
      .map(
        (question, index) =>
          `${index + 1}. ${question.text} (${question.priority ?? 'normal'} priority; ${question.asked ? 'asked' : 'not asked'})`,
      )
      .join('\n');

    try {
      await Share.share({
        title: 'Questions for my appointment',
        message: `Questions for ${appointmentLabel}\n\n${list}`,
      });
    } catch (shareError) {
      const message =
        shareError instanceof Error
          ? shareError.message
          : 'Unable to open the share dialog.';
      Alert.alert('Could not share questions', message);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Appointment details</Text>
      <AppCard>
        <Text style={styles.cardTitle}>{appointment.title}</Text>
        {editing ? (
          <>
            <AppInput
              label="Doctor"
              value={doctor}
              onChangeText={setDoctor}
              placeholder="Doctor name"
            />
            <Text style={styles.formLabel}>Reminder</Text>
            <View style={styles.pickerRow}>
              {reminderOptions.map((option) => (
                <AppButton
                  key={option.value}
                  title={option.label}
                  onPress={() => setSelectedReminder(option.value)}
                  variant={
                    selectedReminder === option.value ? 'primary' : 'secondary'
                  }
                  style={styles.pickerButton}
                />
              ))}
            </View>
            <View style={styles.pickerRow}>
              <AppButton
                title={selectedDate.toLocaleDateString()}
                onPress={() => setShowDatePicker(true)}
                variant="secondary"
                style={styles.pickerButton}
              />
              <AppButton
                title={selectedDate.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                onPress={() => setShowTimePicker(true)}
                variant="secondary"
                style={styles.pickerButton}
              />
            </View>
            {showDatePicker ? (
              <DateTimePicker
                mode="date"
                value={selectedDate}
                onChange={onDateChange}
              />
            ) : null}
            {showTimePicker ? (
              <DateTimePicker
                mode="time"
                value={selectedDate}
                onChange={onTimeChange}
              />
            ) : null}
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </>
        ) : (
          <>
            <Text style={styles.label}>Date</Text>
            <Text style={styles.value}>{appointment.date}</Text>
            <Text style={styles.label}>Time</Text>
            <Text style={styles.value}>{appointment.time}</Text>
            {appointment.clinician ? (
              <>
                <Text style={styles.label}>Doctor</Text>
                <Text style={styles.value}>{appointment.clinician}</Text>
              </>
            ) : null}
            <Text style={styles.label}>Reminder</Text>
            <Text style={styles.value}>
              {appointment.reminderLeadTime === 'one-day'
                ? '1 day before'
                : appointment.reminderLeadTime === 'one-week'
                  ? '1 week before'
                  : 'None'}
            </Text>
          </>
        )}
        {appointment.location ? (
          <>
            <Text style={styles.label}>Location</Text>
            <Text style={styles.value}>{appointment.location}</Text>
          </>
        ) : null}
        {appointment.notes ? (
          <>
            <Text style={styles.label}>Notes</Text>
            <Text style={styles.value}>{appointment.notes}</Text>
          </>
        ) : null}
        <Text style={styles.status}>{appointment.status}</Text>
      </AppCard>
      {editing ? (
        <View style={styles.actions}>
          <AppButton
            title="Save"
            onPress={confirmSave}
            style={styles.actionButton}
          />
          <AppButton
            title="Cancel"
            onPress={() => {
              setEditing(false);
              setError('');
              setDoctor(appointment.clinician ?? '');
            }}
            variant="secondary"
            style={styles.actionButton}
          />
        </View>
      ) : (
        <View style={styles.actions}>
          <AppButton
            title="Edit"
            onPress={() => setEditing(true)}
            style={styles.actionButton}
          />
          <AppButton
            title="Delete"
            onPress={confirmDelete}
            variant="secondary"
            style={styles.actionButton}
          />
        </View>
      )}
      <AppCard style={styles.noteCard}>
        <Text style={styles.cardTitle}>Visit note</Text>
        <AppInput
          label="Title"
          value={noteTitle}
          onChangeText={setNoteTitle}
          placeholder="Visit summary"
        />
        <AppInput
          label="Short note"
          value={noteContent}
          onChangeText={setNoteContent}
          placeholder="Add a short visit note"
          multiline
          numberOfLines={3}
        />
        {noteError ? <Text style={styles.error}>{noteError}</Text> : null}
        <AppButton title="Add note" onPress={addVisitNote} />
      </AppCard>
      {linkedNotes.length > 0 ? (
        <View style={styles.noteList}>
          {linkedNotes.map((note) => (
            <AppCard key={note.id} style={styles.savedNote}>
              {editingNoteId === note.id ? (
                <>
                  <AppInput
                    label="Title"
                    value={editNoteTitle}
                    onChangeText={setEditNoteTitle}
                  />
                  <AppInput
                    label="Short note"
                    value={editNoteContent}
                    onChangeText={setEditNoteContent}
                    multiline
                    numberOfLines={3}
                  />
                  {noteError ? <Text style={styles.error}>{noteError}</Text> : null}
                  <View style={styles.noteActions}>
                    <AppButton
                      title="Save"
                      onPress={() => confirmSaveNote(note)}
                      style={styles.noteActionButton}
                    />
                    <AppButton
                      title="Cancel"
                      onPress={() => {
                        setEditingNoteId(null);
                        setNoteError('');
                      }}
                      variant="secondary"
                      style={styles.noteActionButton}
                    />
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.cardTitle}>{note.title}</Text>
                  <Text style={styles.value}>{note.content}</Text>
                  <View style={styles.noteActions}>
                    <AppButton
                      title="Edit"
                      onPress={() => beginEditingNote(note)}
                      style={styles.noteActionButton}
                    />
                    <AppButton
                      title="Delete"
                      onPress={() => confirmDeleteNote(note)}
                      variant="secondary"
                      style={styles.noteActionButton}
                    />
                  </View>
                </>
              )}
            </AppCard>
          ))}
        </View>
      ) : null}
      {matchedTemplates.length > 0 ? (
        <AppCard style={styles.templateCard}>
          <Text style={styles.cardTitle}>Suggested visit questions</Text>
          <Text style={styles.disclaimer}>
            Offline prompts for discussion with a clinician. This does not provide medical advice.
          </Text>
          {matchedTemplates.map((template) =>
            template.questions.map((text) => {
              const key = `${template.category}-${text}`;
              const existing = questions.find(
                (question) =>
                  question.appointmentId === (nextAppointment?.id ?? appointment.id) &&
                  (question.templateKey === key ||
                    (question.text === text &&
                      question.category === template.category)),
              );
              const isEditing = selectedSuggestionKey === key;
              return (
                <View key={key} style={styles.templateItem}>
                  <Text style={styles.templateCategory}>
                    {template.category}
                  </Text>
                  {isEditing ? (
                    <>
                      <AppInput
                        label="Question"
                        value={suggestionDraft}
                        onChangeText={setSuggestionDraft}
                        multiline
                        numberOfLines={2}
                      />
                      {error ? <Text style={styles.error}>{error}</Text> : null}
                      <View style={styles.templateActions}>
                        <AppButton
                          title="Save"
                          onPress={() =>
                            saveSuggestion(
                              key,
                              template.category,
                              text,
                            )
                          }
                          style={styles.templateActionButton}
                        />
                        <AppButton
                          title="Cancel"
                          onPress={() => {
                            setSelectedSuggestionKey(null);
                            setError('');
                          }}
                          variant="secondary"
                          style={styles.templateActionButton}
                        />
                      </View>
                    </>
                  ) : (
                    <>
                      <Text style={styles.templateQuestion}>
                        {existing?.text ?? text}
                      </Text>
                      {existing ? (
                        <QuestionTrackingControls
                          priority={existing.priority ?? 'normal'}
                          asked={existing.asked ?? false}
                          onChange={(updates) =>
                            updateQuestion({ ...existing, ...updates })
                          }
                        />
                      ) : null}
                      <View style={styles.templateActions}>
                        <AppButton
                          title={existing ? 'Edit' : 'Select'}
                          onPress={() => beginSuggestion(key, existing?.text ?? text)}
                          style={styles.templateActionButton}
                        />
                        {existing ? (
                          <AppButton
                            title="Remove"
                            onPress={() => deleteQuestion(existing.id)}
                            variant="secondary"
                            style={styles.templateActionButton}
                          />
                        ) : null}
                      </View>
                      {existing ? (
                        <View style={styles.reassignment}>
                          <Text style={styles.reassignmentLabel}>Assigned appointment</Text>
                          {appointments.map((item) => (
                            <AppButton
                              key={item.id}
                              title={
                                existing.appointmentId === item.id
                                  ? `Assigned: ${item.date} ${item.time}`
                                  : `Move to ${item.date} ${item.time}`
                              }
                              onPress={() => reassignQuestion(existing.id, item.id)}
                              disabled={existing.appointmentId === item.id}
                              variant="secondary"
                              style={styles.reassignmentButton}
                            />
                          ))}
                        </View>
                      ) : null}
                    </>
                  )}
                </View>
              );
            }),
          )}
        </AppCard>
      ) : null}
      <AppCard style={styles.templateCard}>
        <Text style={styles.cardTitle}>Custom questions</Text>
        {nextAppointment ? (
          <Text style={styles.disclaimer}>
            New questions are grouped under {nextAppointment.date} at {nextAppointment.time}.
          </Text>
        ) : null}
        <AppButton
          title="Share question list"
          onPress={() => void shareQuestionList()}
          disabled={appointmentQuestions.length === 0}
          variant="secondary"
          style={styles.shareButton}
        />
        <AppInput
          label="Question"
          value={customQuestionDraft}
          onChangeText={(text) => {
            setCustomQuestionDraft(text);
            setCustomQuestionError('');
          }}
          placeholder="Type a question for the clinician"
          multiline
          numberOfLines={2}
        />
        {customQuestionError ? (
          <Text style={styles.error}>{customQuestionError}</Text>
        ) : null}
        <AppButton title="Add question" onPress={addCustomQuestion} />

        {questions
          .filter(
            (question) =>
              question.category === 'custom' &&
              question.appointmentId ===
                (nextAppointment?.id ?? appointment.id),
          )
          .map((question) => (
            <View key={question.id} style={styles.customQuestionItem}>
              {editingCustomQuestionId === question.id ? (
                <>
                  <AppInput
                    label="Question"
                    value={editingCustomQuestionDraft}
                    onChangeText={setEditingCustomQuestionDraft}
                    multiline
                    numberOfLines={2}
                  />
                  <View style={styles.templateActions}>
                    <AppButton
                      title="Save"
                      onPress={() => saveCustomQuestion(question.id)}
                      style={styles.templateActionButton}
                    />
                    <AppButton
                      title="Cancel"
                      onPress={() => {
                        setEditingCustomQuestionId(null);
                        setCustomQuestionError('');
                      }}
                      variant="secondary"
                      style={styles.templateActionButton}
                    />
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.templateQuestion}>{question.text}</Text>
                  <QuestionTrackingControls
                    priority={question.priority ?? 'normal'}
                    asked={question.asked ?? false}
                    onChange={(updates) =>
                      updateQuestion({ ...question, ...updates })
                    }
                  />
                  <View style={styles.templateActions}>
                    <AppButton
                      title="Edit"
                      onPress={() => {
                        setEditingCustomQuestionId(question.id);
                        setEditingCustomQuestionDraft(question.text);
                        setCustomQuestionError('');
                      }}
                      style={styles.templateActionButton}
                    />
                    <AppButton
                      title="Remove"
                      onPress={() => deleteQuestion(question.id)}
                      variant="secondary"
                      style={styles.templateActionButton}
                    />
                  </View>
                  <View style={styles.reassignment}>
                    <Text style={styles.reassignmentLabel}>Assigned appointment</Text>
                    {appointments.map((item) => (
                      <AppButton
                        key={item.id}
                        title={
                          question.appointmentId === item.id
                            ? `Assigned: ${item.date} ${item.time}`
                            : `Move to ${item.date} ${item.time}`
                        }
                        onPress={() => reassignQuestion(question.id, item.id)}
                        disabled={question.appointmentId === item.id}
                        variant="secondary"
                        style={styles.reassignmentButton}
                      />
                    ))}
                  </View>
                </>
              )}
            </View>
          ))}
      </AppCard>
      <AppButton
        title="Back"
        onPress={() => router.back()}
        variant="secondary"
        style={styles.backButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: 54,
    paddingBottom: spacing.xxxl,
  },
  title: {
    color: colors.primaryText,
    fontSize: font.size.title,
    fontWeight: font.weight.extrabold,
    marginBottom: spacing.xl,
  },
  cardTitle: {
    color: colors.primaryText,
    fontSize: font.size.xl,
    fontWeight: font.weight.bold,
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.secondaryText,
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
    marginTop: spacing.md,
  },
  value: {
    color: colors.primaryText,
    fontSize: font.size.lg,
    marginTop: spacing.xs,
  },
  status: {
    color: colors.accent,
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
    marginTop: spacing.xl,
    textTransform: 'capitalize',
  },
  backButton: {
    marginTop: spacing.lg,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  formLabel: {
    color: colors.secondaryText,
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
    marginBottom: spacing.xs,
  },
  pickerButton: {
    flex: 1,
  },
  error: {
    color: '#B42318',
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
    marginTop: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  actionButton: {
    flex: 1,
  },
  noteCard: {
    marginTop: spacing.lg,
  },
  noteList: {
    marginTop: spacing.md,
  },
  savedNote: {
    marginBottom: spacing.sm,
  },
  noteActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  noteActionButton: {
    flex: 1,
  },
  templateCard: {
    marginTop: spacing.lg,
  },
  shareButton: {
    marginBottom: spacing.md,
  },
  disclaimer: {
    color: colors.secondaryText,
    fontSize: font.size.sm,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  templateItem: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: spacing.md,
    marginTop: spacing.sm,
  },
  templateCategory: {
    color: colors.accent,
    fontSize: font.size.xs,
    fontWeight: font.weight.bold,
    textTransform: 'uppercase',
  },
  templateQuestion: {
    color: colors.primaryText,
    fontSize: font.size.md,
    marginVertical: spacing.sm,
  },
  templateActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  templateActionButton: {
    flex: 1,
  },
  customQuestionItem: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  reassignment: {
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  reassignmentLabel: {
    color: colors.secondaryText,
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
  },
  reassignmentButton: {
    marginTop: spacing.xs,
  },
});
