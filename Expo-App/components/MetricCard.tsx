import { StyleSheet, Text } from 'react-native';
import { colors, font, spacing } from '../theme';
import { AppCard } from './AppCard';

type MetricCardProps = {
  label: string;
  value: string;
  tone: 'blue' | 'green';
};

export function MetricCard({ label, value, tone }: MetricCardProps) {
  return (
    <AppCard
      style={[styles.card, tone === 'blue' ? styles.blue : styles.green]}
    >
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    flex: 1,
    minHeight: 96,
    padding: 16,
  },
  blue: {
    backgroundColor: colors.metricBlue,
  },
  green: {
    backgroundColor: colors.metricGreen,
  },
  label: {
    color: colors.secondaryText,
    fontSize: font.size.xs,
    fontWeight: font.weight.bold,
  },
  value: {
    color: colors.primaryText,
    fontSize: font.size.xl,
    fontWeight: font.weight.black,
    marginTop: spacing.sm,
  },
});
