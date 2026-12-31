import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MetricCard } from './components/MetricCard';
import { NumberField } from './components/NumberField';
import { calculateRainwater } from './lib/rainwater';
import { colors, font, spacing } from './theme';

export default function App() {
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
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>RAINWATER</Text>
            <Text style={styles.title}>Collection planner</Text>
          </View>
          <Pressable onPress={reset} style={styles.resetButton}>
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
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

        <Text style={styles.sectionTitle}>Your inputs</Text>
        <NumberField
          label="Roof area"
          value={roofArea}
          onChangeText={setRoofArea}
          suffix="m²"
        />
        <NumberField
          label="Annual rainfall"
          value={rainfall}
          onChangeText={setRainfall}
          suffix="mm"
        />
        <NumberField
          label="Collection efficiency"
          value={efficiency}
          onChangeText={setEfficiency}
          suffix="%"
        />

        <Text style={styles.sectionTitle}>At a glance</Text>
        <View style={styles.metrics}>
          <MetricCard
            label="Daily average"
            value={`${result.dailyLitres.toLocaleString()} L`}
            tone="blue"
          />
          <MetricCard
            label="10-year potential"
            value={`${result.tenYearLitres.toLocaleString()} L`}
            tone="green"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: font.size.xs,
    fontWeight: font.weight.extrabold,
    letterSpacing: 1.8,
  },
  title: {
    color: colors.primaryText,
    fontSize: font.size.title,
    fontWeight: font.weight.extrabold,
    marginTop: 3,
  },
  resetButton: {
    backgroundColor: colors.reset,
    borderRadius: 18,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  resetText: {
    color: colors.resetText,
    fontWeight: font.weight.bold,
  },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: 24,
    padding: spacing.xxl,
    marginBottom: 26,
  },
  heroLabel: {
    color: colors.heroLabel,
    fontSize: font.size.md,
    fontWeight: font.weight.bold,
  },
  heroValue: {
    color: colors.white,
    fontSize: font.size.hero,
    fontWeight: font.weight.black,
    marginTop: spacing.sm,
  },
  heroUnit: {
    fontSize: font.size.xl,
  },
  heroDetail: {
    color: colors.heroDetail,
    marginTop: 5,
  },
  sectionTitle: {
    color: colors.primaryText,
    fontSize: font.size.xl,
    fontWeight: font.weight.extrabold,
    marginBottom: spacing.md,
  },
  metrics: {
    flexDirection: 'row',
    gap: 12,
  },
});
