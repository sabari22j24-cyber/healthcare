import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton, AppCard } from '../../components';
import { useAppState } from '../../context';
import { colors, font, spacing } from '../../theme';

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { appointments } = useAppState();
  const appointment = appointments.find((item) => item.id === id);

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

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Appointment details</Text>
      <AppCard>
        <Text style={styles.cardTitle}>{appointment.title}</Text>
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
});
