import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, font, spacing } from '../theme';

type NumberFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  suffix: string;
};

export function NumberField({
  label,
  value,
  onChangeText,
  suffix,
}: NumberFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          keyboardType="decimal-pad"
          onChangeText={onChangeText}
          style={styles.input}
          value={value}
        />
        <Text style={styles.suffix}>{suffix}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  label: {
    color: colors.secondaryText,
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
  },
  inputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 2,
  },
  input: {
    color: colors.primaryText,
    flex: 1,
    fontSize: font.size.xxl,
    fontWeight: font.weight.extrabold,
    paddingVertical: 4,
  },
  suffix: {
    color: colors.accent,
    fontSize: font.size.lg,
    fontWeight: font.weight.extrabold,
  },
});
