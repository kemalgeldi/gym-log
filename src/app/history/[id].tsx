import { router, useLocalSearchParams } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { ActionButton, BackButton, Screen, Stat, Tag, palette, ui } from '@/components/gym/ui';
import { useWorkouts } from '@/hooks/use-workouts';
import { completedSets, durationMinutes, formatDate, formatNumber, parseSet, plural } from '@/lib/workouts';

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { journal, deleteWorkout } = useWorkouts();
  const workout = journal.history.find((item) => item.id === id);

  if (!workout) return <Screen>
    <BackButton label="Мои тренировки" onPress={() => router.replace('/')} />
    <Text style={ui.title}>Тренировка не найдена</Text>
    <Text style={ui.body}>Возможно, эта запись была удалена.</Text>
  </Screen>;

  function confirmDelete() {
    Alert.alert('Удалить тренировку?', 'Эта запись будет удалена из истории.', [
      { text: 'Оставить', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => { deleteWorkout(workout!.id); router.replace('/'); } },
    ]);
  }

  return (
    <Screen>
      <BackButton label="Мои тренировки" onPress={() => router.replace('/')} />
      <View style={styles.heading}>
        <Text style={ui.eyebrow}>ТРЕНИРОВКА ЗАВЕРШЕНА</Text>
        <Text style={ui.title}>{workout.name}</Text>
        <Text style={ui.body}>{formatDate(workout.startedAt)} · {new Date(workout.startedAt).getFullYear()}</Text>
      </View>
      <View style={[ui.card, ui.row]}>
        <Stat value={workout.exercises.length} label={plural(workout.exercises.length, ['упражнение', 'упражнения', 'упражнений'])} />
        <Stat value={completedSets(workout).length} label={plural(completedSets(workout).length, ['подход', 'подхода', 'подходов'])} />
        <Stat value={durationMinutes(workout)} label={plural(durationMinutes(workout), ['минута', 'минуты', 'минут'])} />
      </View>
      <Text style={ui.sectionTitle}>Твои результаты</Text>
      {workout.exercises.map((exercise, index) => <View key={exercise.id} style={ui.card}>
        <Tag>{String(index + 1).padStart(2, '0')} · {exercise.group}</Tag>
        <Text style={ui.sectionTitle}>{exercise.name}</Text>
        <Text style={ui.small}>{exercise.weightHint}</Text>
        {exercise.sets.map((set, setIndex) => {
          const values = parseSet(set)!;
          return <View key={set.id} style={styles.resultRow}>
            <Text style={ui.small}>Подход {setIndex + 1}</Text>
            <Text style={styles.result}>{formatNumber(values.weight)} кг <Text style={styles.multiply}>×</Text> {values.reps}</Text>
            <Text style={styles.check}>✓</Text>
          </View>;
        })}
      </View>)}
      <ActionButton label="Вернуться к тренировкам" onPress={() => router.replace('/')} />
      <ActionButton label="Удалить эту тренировку" danger onPress={confirmDelete} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 10 },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: palette.line },
  result: { flex: 1, textAlign: 'right', color: palette.ink, fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  multiply: { color: palette.muted, fontWeight: '400' },
  check: { color: palette.accent, fontSize: 18, fontWeight: '700' },
});
