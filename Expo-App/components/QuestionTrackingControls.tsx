import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Question, QuestionPriority } from '../type';
import { colors, font, spacing } from '../theme';

type QuestionTrackingControlsProps = {
  priority: QuestionPriority;
  asked: boolean;
  onChange: (updates: Pick<Question, 'priority' | 'asked'>) => void;
};

const priorities: QuestionPriority[] = ['low', 'normal', 'high'];

export function QuestionTrackingControls({
  priority,
  asked,
  onChange,
}: QuestionTrackingControlsProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Priority</Text>
      <View style={styles.priorities}>
        {priorities.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: priority === option }}
            onPress={() => onChange({ priority: option })}
            style={[
              styles.priority,
              priority === option && styles.prioritySelected,
            ]}
          >
            <Text
              style={[
                styles.priorityText,
                priority === option && styles.priorityTextSelected,
              ]}
            >
              {option}
            </Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: asked }}
        onPress={() => onChange({ asked: !asked })}
        style={styles.askedRow}
      >
        <View style={[styles.checkbox, asked && styles.checkboxChecked]}>
          {asked ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>
        <Text style={styles.askedText}>Asked</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.md,
  },
  label: {
    color: colors.secondaryText,
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
    marginBottom: spacing.xs,
  },
  priorities: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  priority: {
    alignItems: 'center',
    backgroundColor: colors.reset,
    borderRadius: 12,
    flex: 1,
    paddingVertical: spacing.sm,
  },
  prioritySelected: {
    backgroundColor: colors.primary,
  },
  priorityText: {
    color: colors.resetText,
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
    textTransform: 'capitalize',
  },
  priorityTextSelected: {
    color: colors.white,
  },
  askedRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: spacing.md,
    minHeight: 40,
  },
  checkbox: {
    alignItems: 'center',
    borderColor: colors.secondaryText,
    borderRadius: 5,
    borderWidth: 1,
    height: 22,
    justifyContent: 'center',
    width: 22,
  },
  checkboxChecked: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  checkmark: {
    color: colors.white,
    fontSize: font.size.sm,
    fontWeight: font.weight.bold,
  },
  askedText: {
    color: colors.primaryText,
    fontSize: font.size.md,
    marginLeft: spacing.sm,
  },
});
