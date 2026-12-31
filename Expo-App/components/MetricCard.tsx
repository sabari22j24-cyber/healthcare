import { StyleSheet, Text, View } from 'react-native';

type MetricCardProps = {
  label: string;
  value: string;
  tone: 'blue' | 'green';
};

export function MetricCard({ label, value, tone }: MetricCardProps) {
  return (
    <View style={[styles.card, tone === 'blue' ? styles.blue : styles.green]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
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
    backgroundColor: '#E7F2F7',
  },
  green: {
    backgroundColor: '#E7F3EE',
  },
  label: {
    color: '#667D8F',
    fontSize: 12,
    fontWeight: '700',
  },
  value: {
    color: '#15324A',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 10,
  },
});
