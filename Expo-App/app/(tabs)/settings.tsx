import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useAppState } from '../../context/AppStateContext';
import { colors, font, spacing } from '../../theme';

export default function SettingsScreen() {
  const { notificationsEnabled, setNotificationsEnabled } = useAppState();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.row}>
        <View>
          <Text style={styles.label}>Notifications</Text>
          <Text style={styles.detail}>Appointment reminders</Text>
        </View>
        <Switch
          value={notificationsEnabled}
          onValueChange={(enabled) => void setNotificationsEnabled(enabled)}
          trackColor={{ false: colors.border, true: colors.accent }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl, paddingTop: 54, paddingBottom: spacing.xxxl },
  title: { color: colors.primaryText, fontSize: font.size.title, fontWeight: font.weight.extrabold, marginBottom: spacing.xl },
  row: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 16, borderWidth: 1, padding: spacing.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: colors.primaryText, fontSize: font.size.lg, fontWeight: font.weight.bold },
  detail: { color: colors.secondaryText, fontSize: font.size.sm, marginTop: spacing.xs },
});
