import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { MetricCard } from '../../components/MetricCard';
import { NumberField } from '../../components/NumberField';
import { AppButton } from '../../components/AppButton';
import { AppCard } from '../../components/AppCard';
import { useAppState } from '../../context';
import { calculateRainwater } from '../../lib/rainwater';
import { colors, font, spacing } from '../../theme';

export default function HomeScreen() {
  const { appointments, questions } = useAppState();
  const [now, setNow] = useState(0);
  const [roofArea, setRoofArea] = useState('120');
  const [rainfall, setRainfall] = useState('900');
  const [efficiency, setEfficiency] = useState('80');

  const result = useMemo(
    () => calculateRainwater({
      roofArea: Number(roofArea),
      rainfall: Number(rainfall),
      efficiency: Number(efficiency),
    }),
    [roofArea, rainfall, efficiency],
  );
  useEffect(() => {
    const initialTimer = setTimeout(() => setNow(Date.now()), 0);
    const refreshTimer = setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(refreshTimer);
    };
  }, []);

  const nextAppointment = useMemo(() => {
    return appointments
      .filter(
        (appointment) =>
          appointment.status === 'scheduled' ||
          appointment.status === 'rescheduled',
      )
      .map((appointment) => ({
        appointment,
        timestamp: new Date(
          `${appointment.date}T${appointment.time}`,
        ).getTime(),
      }))
      .filter(({ timestamp }) => Number.isFinite(timestamp) && timestamp >= now)
      .sort((first, second) => first.timestamp - second.timestamp)[0]
      ?.appointment;
  }, [appointments, now]);
  const pendingQuestions = useMemo(
    () => questions.filter((question) => question.asked !== true).slice(0, 3),
    [questions],
  );

  const reset = () => {
    setRoofArea('120');
    setRainfall('900');
    setEfficiency('80');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>RAINWATER</Text>
            <Text style={styles.title}>Collection planner</Text>
          </View>
          <AppButton
            onPress={reset}
            title="Reset"
            variant="secondary"
            style={styles.resetButton}
          />
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Estimated annual harvest</Text>
          <Text style={styles.heroValue}>
            {result.annualLitres.toLocaleString()}
            <Text style={styles.heroUnit}> L</Text>
          </Text>
          <Text style={styles.heroDetail}>
            About {result.monthlyLitres.toLocaleString()} litres each month
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Coming up</Text>
        <AppCard style={styles.dashboardCard}>
          <Text style={styles.cardHeading}>Next appointment</Text>
          {nextAppointment ? (
            <>
              <Text style={styles.dashboardValue}>
                {nextAppointment.title}
              </Text>
              <Text style={styles.dashboardDetail}>
                {new Date(
                  `${nextAppointment.date}T${nextAppointment.time}`,
                ).toLocaleString([], {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </Text>
              <AppButton
                title="View appointments"
                onPress={() => router.push('/(tabs)/appointments')}
                variant="secondary"
                style={styles.dashboardButton}
              />
            </>
          ) : (
            <Text style={styles.dashboardDetail}>
              No upcoming appointments scheduled.
            </Text>
          )}
        </AppCard>

        <AppCard style={styles.dashboardCard}>
          <Text style={styles.cardHeading}>Questions to ask</Text>
          {pendingQuestions.length > 0 ? (
            pendingQuestions.map((question) => (
              <View key={question.id} style={styles.questionRow}>
                <Text style={styles.dashboardValue}>{question.text}</Text>
                <Text style={styles.dashboardDetail}>
                  {question.priority ?? 'normal'} priority
                  {question.appointmentId
                    ? ` · ${
                        appointments.find(
                          (appointment) =>
                            appointment.id === question.appointmentId,
                        )?.date ?? 'appointment'
                      }`
                    : ''}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.dashboardDetail}>
              No pending questions.
            </Text>
          )}
        </AppCard>

        <Text style={styles.sectionTitle}>Your inputs</Text>
        <NumberField label="Roof area" value={roofArea} onChangeText={setRoofArea} suffix="m²" />
        <NumberField label="Annual rainfall" value={rainfall} onChangeText={setRainfall} suffix="mm" />
        <NumberField label="Collection efficiency" value={efficiency} onChangeText={setEfficiency} suffix="%" />

        <Text style={styles.sectionTitle}>At a glance</Text>
        <View style={styles.metrics}>
          <MetricCard label="Daily average" value={`${result.dailyLitres.toLocaleString()} L`} tone="blue" />
          <MetricCard label="10-year potential" value={`${result.tenYearLitres.toLocaleString()} L`} tone="green" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: 54, paddingBottom: spacing.xxxl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xxl },
  eyebrow: { color: colors.accent, fontSize: font.size.xs, fontWeight: font.weight.extrabold, letterSpacing: 1.8 },
  title: { color: colors.primaryText, fontSize: font.size.title, fontWeight: font.weight.extrabold, marginTop: 3 },
  resetButton: { backgroundColor: colors.reset, borderRadius: 18, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  resetText: { color: colors.resetText, fontWeight: font.weight.bold },
  hero: { backgroundColor: colors.primary, borderRadius: 24, padding: spacing.xxl, marginBottom: 26 },
  heroLabel: { color: colors.heroLabel, fontSize: font.size.md, fontWeight: font.weight.bold },
  heroValue: { color: colors.white, fontSize: font.size.hero, fontWeight: font.weight.black, marginTop: spacing.sm },
  heroUnit: { fontSize: font.size.xl },
  heroDetail: { color: colors.heroDetail, marginTop: spacing.xs },
  sectionTitle: { color: colors.primaryText, fontSize: font.size.xl, fontWeight: font.weight.extrabold, marginBottom: spacing.md },
  metrics: { flexDirection: 'row', gap: spacing.md },
  dashboardCard: { marginBottom: spacing.md },
  cardHeading: { color: colors.primaryText, fontSize: font.size.lg, fontWeight: font.weight.bold },
  dashboardValue: { color: colors.primaryText, fontSize: font.size.md, fontWeight: font.weight.semibold, marginTop: spacing.sm },
  dashboardDetail: { color: colors.secondaryText, fontSize: font.size.sm, marginTop: spacing.xs },
  dashboardButton: { marginTop: spacing.md },
  questionRow: { borderTopColor: colors.border, borderTopWidth: 1, marginTop: spacing.md, paddingTop: spacing.sm },
});
