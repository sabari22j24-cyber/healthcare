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
    backgroundColor: '#F5F8FC',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 54,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  eyebrow: {
    color: '#22836A',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  title: {
    color: '#15324A',
    fontSize: 27,
    fontWeight: '800',
    marginTop: 3,
  },
  resetButton: {
    backgroundColor: '#E5EDF4',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  resetText: {
    color: '#31556F',
    fontWeight: '700',
  },
  hero: {
    backgroundColor: '#176B87',
    borderRadius: 24,
    padding: 24,
    marginBottom: 26,
  },
  heroLabel: {
    color: '#D7EEF5',
    fontSize: 14,
    fontWeight: '700',
  },
  heroValue: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '900',
    marginTop: 8,
  },
  heroUnit: {
    fontSize: 18,
  },
  heroDetail: {
    color: '#BCE1EC',
    marginTop: 5,
  },
  sectionTitle: {
    color: '#15324A',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },
  metrics: {
    flexDirection: 'row',
    gap: 12,
  },
});
