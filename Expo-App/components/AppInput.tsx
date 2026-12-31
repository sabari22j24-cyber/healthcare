import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { colors, font, spacing } from '../theme';

type AppInputProps = Omit<TextInputProps, 'style'> & {
  label: string;
  suffix?: string;
};

export function AppInput({
  label,
  suffix,
  ...textInputProps
}: AppInputProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          placeholderTextColor={colors.secondaryText}
          style={styles.input}
          {...textInputProps}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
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
    paddingVertical: spacing.xs,
  },
  suffix: {
    color: colors.accent,
    fontSize: font.size.lg,
    fontWeight: font.weight.extrabold,
  },
});