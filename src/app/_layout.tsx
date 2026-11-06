import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, palette, ui } from '@/components/gym/ui';
import { WorkoutProvider } from '@/hooks/workout-store';
import { useWorkouts } from '@/hooks/use-workouts';

function AppContent() {
  const { loadStatus, retryLoad } = useWorkouts();
  if (loadStatus === 'loading') return <SafeAreaView style={styles.loading}>
    <ActivityIndicator color={palette.accent} size="large" />
    <Text style={ui.body}>Открываем твой дневник…</Text>
  </SafeAreaView>;
  if (loadStatus === 'error') return <SafeAreaView style={styles.loading}>
    <View style={styles.message}>
      <Text style={ui.sectionTitle}>Не удалось открыть дневник</Text>
      <Text style={ui.body}>Не получилось прочитать сохранённые тренировки. Данные не изменены. Попробуй открыть их ещё раз.</Text>
      <ActionButton label="Повторить" onPress={retryLoad} />
    </View>
  </SafeAreaView>;
  return <Slot />;
}

export default function RootLayout() {
  return <WorkoutProvider>
    <StatusBar style="dark" />
    <AppContent />
  </WorkoutProvider>;
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: palette.background, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 },
  message: { maxWidth: 440, gap: 16 },
});
