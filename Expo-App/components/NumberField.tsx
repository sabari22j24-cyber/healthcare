import { StyleSheet, Text, TextInput, View } from 'react-native';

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
    backgroundColor: '#FFFFFF',
    borderColor: '#DDE7EF',
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  label: {
    color: '#667D8F',
    fontSize: 13,
    fontWeight: '700',
  },
  inputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 2,
  },
  input: {
    color: '#15324A',
    flex: 1,
    fontSize: 20,
    fontWeight: '800',
    paddingVertical: 4,
  },
  suffix: {
    color: '#22836A',
    fontSize: 15,
    fontWeight: '800',
  },
});
