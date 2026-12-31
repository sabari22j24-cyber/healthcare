import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { AppCard } from '../../components';
import { useAppState } from '../../context/AppStateContext';
import { colors, font, spacing } from '../../theme';

export default function SettingsScreen() {
  const {
    notificationsEnabled,
    setNotificationsEnabled,
    clearAllData,
  } = useAppState();

  const updateNotifications = async (enabled: boolean) => {
    try {
      await setNotificationsEnabled(enabled);
    } catch (error) {
      Alert.alert(
        'Settings not saved',
        error instanceof Error ? error.message : 'Unable to save this setting.',
      );
    }
  };

  const confirmDeleteAllData = () => {
    Alert.alert(
      'Delete all data?',
      'This clears appointments, visit notes, questions, saved preferences, and all scheduled appointment reminders. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete all',
          style: 'destructive',
          onPress: () => void deleteAllData(),
        },
      ],
    );
  };

  const deleteAllData = async () => {
    try {
      await clearAllData();
      Alert.alert('Data deleted', 'Your local app data has been cleared.');
    } catch (error) {
      Alert.alert(
        'Data not fully deleted',
        error instanceof Error
          ? error.message
          : 'Some local data could not be removed.',
      );
    }
  };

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
          onValueChange={(enabled) => void updateNotifications(enabled)}
          trackColor={{ false: colors.border, true: colors.accent }}
        />
      </View>
      <AppCard style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Privacy</Text>
        <Text style={styles.body}>
          Appointments, notes, and questions stay in local app memory and are
          not synced to a server. They may be lost when the app is closed.
          Reminder preferences are stored on this device. Sharing only happens
          when you choose a share destination.
        </Text>
      </AppCard>
      <AppCard style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Medical disclaimer</Text>
        <Text style={styles.body}>
          This app is for organization only. It does not provide medical advice,
          diagnosis, or treatment. Discuss care decisions with a qualified
          clinician. For an emergency, contact local emergency services.
        </Text>
      </AppCard>
      <AppCard style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Delete all data</Text>
        <Text style={styles.body}>
          Remove local appointments, notes, questions, preferences, and
          scheduled reminders from this app.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={confirmDeleteAllData}
          style={styles.deleteButton}
        >
          <Text style={styles.deleteButtonText}>Delete all data</Text>
        </Pressable>
      </AppCard>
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
  infoCard: { marginTop: spacing.lg },
  sectionTitle: { color: colors.primaryText, fontSize: font.size.lg, fontWeight: font.weight.bold, marginBottom: spacing.sm },
  body: { color: colors.secondaryText, fontSize: font.size.md, lineHeight: 21 },
  deleteButton: { alignItems: 'center', backgroundColor: '#FCE8E6', borderRadius: 12, marginTop: spacing.lg, padding: spacing.md },
  deleteButtonText: { color: '#B42318', fontSize: font.size.md, fontWeight: font.weight.bold },
});
