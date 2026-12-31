import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Appointment } from '../../type';
import { colors, font, spacing } from '../../theme';

const appointments: Appointment[] = [
  {
    id: '1',
    title: 'System inspection',
    date: '2026-01-14',
    time: '10:30',
    clinician: 'Water systems team',
    status: 'scheduled',
  },
];

export default function AppointmentsScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Appointments</Text>
      {appointments.map((appointment) => (
        <View key={appointment.id} style={styles.card}>
          <Text style={styles.cardTitle}>{appointment.title}</Text>
          <Text style={styles.detail}>{appointment.date} at {appointment.time}</Text>
          {appointment.clinician ? (
            <Text style={styles.detail}>{appointment.clinician}</Text>
          ) : null}
          <Text style={styles.status}>{appointment.status}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: 54, paddingBottom: spacing.xxxl },
  title: { color: colors.primaryText, fontSize: font.size.title, fontWeight: font.weight.extrabold, marginBottom: spacing.xl },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 16, borderWidth: 1, padding: spacing.lg, marginBottom: spacing.md },
  cardTitle: { color: colors.primaryText, fontSize: font.size.xl, fontWeight: font.weight.bold },
  detail: { color: colors.secondaryText, marginTop: spacing.xs },
  status: { color: colors.accent, fontSize: font.size.sm, fontWeight: font.weight.bold, marginTop: spacing.md, textTransform: 'capitalize' },
});
