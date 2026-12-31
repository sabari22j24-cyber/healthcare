import { AppInput } from './AppInput';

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
    <AppInput
      keyboardType="decimal-pad"
      label={label}
      onChangeText={onChangeText}
      suffix={suffix}
      value={value}
    />
  );
}
