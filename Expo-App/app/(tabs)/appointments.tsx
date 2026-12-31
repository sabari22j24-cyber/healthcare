import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import type { Appointment } from '../../type';
import { colors, font, spacing } from '../../theme';
import { AppButton, AppInput, AppCard } from '../../components';
import { useAppState } from '../../context';

export default function AppointmentsScreen() {
  const { appointments, addAppointment } = useAppState();
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState('');

  const submitAppointment = () => {
    if (!doctor.trim() || !date.trim() || !time.trim()) {
      setError('Enter a doctor, date, and time.');
      return;
    }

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
    setDate('');
    setTime('');
    setError('');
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
        <AppInput
          label="Date"
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
        />
        <AppInput
          label="Time"
          value={time}
          onChangeText={setTime}
          placeholder="HH:MM"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AppButton title="Add appointment" onPress={submitAppointment} />
      </AppCard>

      {appointments.length === 0 ? (
        <Text style={styles.empty}>No appointments scheduled.</Text>
      ) : (
        appointments.map((appointment) => (
          <AppCard key={appointment.id} style={styles.card}>
            <Text style={styles.cardTitle}>{appointment.title}</Text>
            <Text style={styles.detail}>
              {appointment.date} at {appointment.time}
            </Text>
            {appointment.clinician ? (
              <Text style={styles.detail}>{appointment.clinician}</Text>
            ) : null}
            <Text style={styles.status}>{appointment.status}</Text>
          </AppCard>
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
  card: { marginBottom: spacing.md },
  error: { color: '#B42318', fontSize: font.size.sm, fontWeight: font.weight.bold, marginBottom: spacing.md },
  empty: { color: colors.secondaryText, textAlign: 'center', marginTop: spacing.lg },
  cardTitle: { color: colors.primaryText, fontSize: font.size.xl, fontWeight: font.weight.bold },
  detail: { color: colors.secondaryText, marginTop: spacing.xs },
  status: { color: colors.accent, fontSize: font.size.sm, fontWeight: font.weight.bold, marginTop: spacing.md, textTransform: 'capitalize' },
});
