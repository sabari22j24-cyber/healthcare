import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import type { Appointment, AppointmentStatus } from '../../type';
import { colors, font, spacing } from '../../theme';
import { AppButton, AppInput, AppCard } from '../../components';
import { useAppState } from '../../context';

export default function AppointmentsScreen() {
  const { appointments, addAppointment } = useAppState();
  const [doctor, setDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    AppointmentStatus | 'all'
  >('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'upcoming' | 'past'>(
    'all',
  );
  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();
    const now = Date.now();

    return [...appointments]
      .filter((appointment) => {
        const matchesSearch =
          !query ||
          [
            appointment.title,
            appointment.clinician,
            appointment.date,
            appointment.time,
            appointment.location,
            appointment.notes,
          ]
            .filter((value): value is string => typeof value === 'string')
            .some((value) => value.toLowerCase().includes(query));
        const matchesStatus =
          statusFilter === 'all' || appointment.status === statusFilter;
        const timestamp = new Date(
          `${appointment.date}T${appointment.time}`,
        ).getTime();
        const matchesDate =
          dateFilter === 'all' ||
          (dateFilter === 'upcoming' &&
            Number.isFinite(timestamp) &&
            timestamp >= now) ||
          (dateFilter === 'past' &&
            Number.isFinite(timestamp) &&
            timestamp < now);

        return matchesSearch && matchesStatus && matchesDate;
      })
      .sort((first, second) =>
        `${first.date}T${first.time}`.localeCompare(
          `${second.date}T${second.time}`,
        ),
      );
  }, [appointments, search, statusFilter, dateFilter]);

  const statuses: Array<AppointmentStatus | 'all'> = [
    'all',
    'scheduled',
    'rescheduled',
    'completed',
    'cancelled',
  ];
  const dateRanges: Array<'all' | 'upcoming' | 'past'> = [
    'all',
    'upcoming',
    'past',
  ];

  const submitAppointment = () => {
    if (!doctor.trim()) {
      setError('Enter a doctor, date, and time.');
      return;
    }

    const date = selectedDate.toISOString().slice(0, 10);
    const time = selectedTime.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const appointment: Appointment = {
      id: `${Date.now()}`,
      title: `Appointment with ${doctor.trim()}`,
      clinician: doctor.trim(),
      date: date.trim(),
      time: time.trim(),
      status: 'scheduled',
    };

    addAppointment(appointment);
    setDoctor('');
    setError('');
  };

  const onDateChange = (
    _event: DateTimePickerEvent,
    date?: Date,
  ) => {
    if (Platform.OS !== 'ios') {
      setShowDatePicker(false);
    }
    if (date) {
      setSelectedDate(date);
      setError('');
    }
  };

  const onTimeChange = (
    _event: DateTimePickerEvent,
    time?: Date,
  ) => {
    if (Platform.OS !== 'ios') {
      setShowTimePicker(false);
    }
    if (time) {
      setSelectedTime(time);
      setError('');
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Appointments</Text>
      <AppCard style={styles.formCard}>
        <Text style={styles.formTitle}>Add appointment</Text>
        <AppInput
          label="Doctor"
          value={doctor}
          onChangeText={setDoctor}
          placeholder="Doctor name"
        />
        <View style={styles.pickerRow}>
          <AppButton
            title={selectedDate.toLocaleDateString()}
            onPress={() => setShowDatePicker(true)}
            variant="secondary"
            style={styles.pickerButton}
          />
          <AppButton
            title={selectedTime.toLocaleTimeString([], {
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
            value={selectedTime}
            onChange={onTimeChange}
          />
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AppButton title="Add appointment" onPress={submitAppointment} />
      </AppCard>

      <AppInput
        label="Search appointments"
        value={search}
        onChangeText={setSearch}
        placeholder="Doctor, date, location..."
        autoCapitalize="none"
        returnKeyType="search"
      />
      <Text style={styles.filterLabel}>Status</Text>
      <View style={styles.filters}>
        {statuses.map((status) => (
          <AppButton
            key={status}
            title={status}
            onPress={() => setStatusFilter(status)}
            variant={statusFilter === status ? 'primary' : 'secondary'}
            style={styles.filterButton}
          />
        ))}
      </View>
      <Text style={styles.filterLabel}>Date</Text>
      <View style={styles.filters}>
        {dateRanges.map((range) => (
          <AppButton
            key={range}
            title={range}
            onPress={() => setDateFilter(range)}
            variant={dateFilter === range ? 'primary' : 'secondary'}
            style={styles.filterButton}
          />
        ))}
      </View>

      {appointments.length === 0 ? (
        <Text style={styles.empty}>No appointments scheduled.</Text>
      ) : filteredAppointments.length === 0 ? (
        <Text style={styles.empty}>No appointments match these filters.</Text>
      ) : (
        filteredAppointments.map((appointment) => (
          <Pressable
            key={appointment.id}
            onPress={() =>
              router.push({
                pathname: '/appointment/[id]',
                params: { id: appointment.id },
              })
            }
          >
            <AppCard style={styles.card}>
              <Text style={styles.cardTitle}>{appointment.title}</Text>
              <Text style={styles.detail}>
                {appointment.date} at {appointment.time}
              </Text>
              {appointment.clinician ? (
                <Text style={styles.detail}>{appointment.clinician}</Text>
              ) : null}
              <Text style={styles.status}>{appointment.status}</Text>
            </AppCard>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: 54, paddingBottom: spacing.xxxl },
  title: { color: colors.primaryText, fontSize: font.size.title, fontWeight: font.weight.extrabold, marginBottom: spacing.xl },
  formCard: { marginBottom: spacing.xl },
  formTitle: { color: colors.primaryText, fontSize: font.size.xl, fontWeight: font.weight.bold, marginBottom: spacing.md },
  pickerRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  pickerButton: { flex: 1, minWidth: 0 },
  card: { marginBottom: spacing.md },
  error: { color: '#B42318', fontSize: font.size.sm, fontWeight: font.weight.bold, marginBottom: spacing.md },
  empty: { color: colors.secondaryText, textAlign: 'center', marginTop: spacing.lg },
  cardTitle: { color: colors.primaryText, fontSize: font.size.xl, fontWeight: font.weight.bold },
  detail: { color: colors.secondaryText, marginTop: spacing.xs },
  status: { color: colors.accent, fontSize: font.size.sm, fontWeight: font.weight.bold, marginTop: spacing.md, textTransform: 'capitalize' },
  filterLabel: { color: colors.primaryText, fontSize: font.size.sm, fontWeight: font.weight.bold, marginBottom: spacing.xs, marginTop: spacing.sm },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.sm },
  filterButton: { minHeight: 38, paddingHorizontal: spacing.md },
});
