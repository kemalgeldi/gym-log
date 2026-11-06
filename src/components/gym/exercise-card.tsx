import { Alert, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ActionButton, palette, Tag, ui } from './ui';

import { useWorkouts } from '@/hooks/use-workouts';
import { formatDate, parseSet, type WorkoutExercise } from '@/lib/workouts';

export function ExerciseCard({ exercise, number }: { exercise: WorkoutExercise; number: number }) {
  const { journal, addSet, changeSet, removeSet, removeExercise } = useWorkouts();
  const previousWorkout = journal.history.find((workout) => workout.exercises.some((item) =>
    item.name === exercise.name && item.weightHint === exercise.weightHint));
  const previous = previousWorkout?.exercises.find((item) => item.name === exercise.name && item.weightHint === exercise.weightHint);

  function toggleSet(setId: string) {
    const set = exercise.sets.find((item) => item.id === setId);
    if (!set) return;
    if (!set.completed && !parseSet(set)) {
      Alert.alert('Проверь подход', 'Укажи вес от 0 до 2000 кг и целое число повторений от 1 до 999. Для упражнений без отягощения вес — 0.');
      return;
    }
    Keyboard.dismiss();
    changeSet(exercise.id, setId, { completed: !set.completed });
  }

  function confirmRemoveExercise() {
    Alert.alert('Убрать упражнение?', `«${exercise.name}» и его подходы будут удалены из текущей тренировки.`, [
      { text: 'Оставить', style: 'cancel' },
      { text: 'Убрать', style: 'destructive', onPress: () => removeExercise(exercise.id) },
    ]);
  }

  function confirmRemoveSet(setId: string) {
    const set = exercise.sets.find((item) => item.id === setId);
    if (set?.completed || set?.weight || set?.reps) {
      Alert.alert('Удалить подход?', 'Запись этого подхода будет удалена.', [
        { text: 'Оставить', style: 'cancel' },
        { text: 'Удалить', style: 'destructive', onPress: () => removeSet(exercise.id, setId) },
      ]);
    } else removeSet(exercise.id, setId);
  }

  return (
    <View style={ui.card}>
      <View style={ui.between}>
        <Tag>{String(number).padStart(2, '0')} · {exercise.group}</Tag>
        <Pressable accessibilityRole="button" accessibilityLabel={`Убрать упражнение ${exercise.name}`}
          onPress={confirmRemoveExercise} style={styles.removeExercise}>
          <Text style={ui.small}>Убрать</Text>
        </Pressable>
      </View>
      <Text style={styles.name}>{exercise.name}</Text>
      <Text style={ui.small}>{exercise.weightHint}</Text>
      {previous && previousWorkout && <View style={styles.previous}>
        <Text style={styles.previousLabel}>В прошлый раз · {formatDate(previousWorkout.startedAt)}</Text>
        <Text style={ui.small}>{previous.sets.map((set) => `${set.weight} × ${set.reps}`).join('  /  ')}</Text>
      </View>}
      <View style={styles.columnHeaders}>
        <Text style={[styles.columnLabel, styles.setNumber]}>СЕТ</Text>
        <Text style={[styles.columnLabel, ui.flex]}>КГ</Text>
        <Text style={[styles.columnLabel, ui.flex]}>ПОВТОРЫ</Text>
        <Text style={[styles.columnLabel, styles.actionColumn]}>ГОТОВО</Text>
        <View style={styles.deleteColumn} />
      </View>
      {exercise.sets.map((set, index) => <View key={set.id} style={[styles.setRow, set.completed && styles.completedRow]}>
        <Text style={[styles.setNumber, styles.number]}>{index + 1}</Text>
        <TextInput accessibilityLabel={`${exercise.name}, подход ${index + 1}, вес в кг`}
          value={set.weight} onChangeText={(weight) => changeSet(exercise.id, set.id, { weight, completed: false })}
          keyboardType="decimal-pad" inputMode="decimal" maxLength={8} selectTextOnFocus
          placeholder="0" placeholderTextColor={palette.muted} style={styles.numberInput} />
        <TextInput accessibilityLabel={`${exercise.name}, подход ${index + 1}, повторения`}
          value={set.reps} onChangeText={(reps) => changeSet(exercise.id, set.id, { reps, completed: false })}
          keyboardType="number-pad" inputMode="numeric" maxLength={3} selectTextOnFocus
          placeholder="—" placeholderTextColor={palette.muted} style={styles.numberInput} />
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: set.completed }}
          accessibilityLabel={`${exercise.name}, подход ${index + 1}: выполнен`}
          onPress={() => toggleSet(set.id)} style={[styles.check, set.completed && styles.checked]}>
          <Text style={[styles.checkText, set.completed && styles.checkedText]}>✓</Text>
        </Pressable>
        <Pressable accessibilityRole="button" hitSlop={6} accessibilityLabel={`Удалить подход ${index + 1} упражнения ${exercise.name}`}
          onPress={() => confirmRemoveSet(set.id)} style={styles.deleteColumn}>
          <Text style={styles.deleteText}>×</Text>
        </Pressable>
      </View>)}
      <ActionButton label="＋ Добавить подход" secondary onPress={() => addSet(exercise.id)} />
    </View>
  );
}

const styles = StyleSheet.create({
  name: { color: palette.ink, fontSize: 20, fontWeight: '700', lineHeight: 26 },
  removeExercise: { minHeight: 44, paddingLeft: 12, justifyContent: 'center' },
  previous: { padding: 12, borderRadius: 10, gap: 4, backgroundColor: palette.input },
  previousLabel: { color: palette.accent, fontSize: 11, fontWeight: '700' },
  columnHeaders: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  columnLabel: { fontSize: 9, fontWeight: '700', color: palette.muted, textAlign: 'center' },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginHorizontal: -5, paddingHorizontal: 5,
    paddingVertical: 4, borderRadius: 12 },
  completedRow: { backgroundColor: '#EFF6ED' },
  setNumber: { width: 24, textAlign: 'center' },
  number: { color: palette.muted, fontWeight: '700', fontSize: 14 },
  numberInput: { flex: 1, minWidth: 0, minHeight: 46, backgroundColor: palette.input,
    borderWidth: 1, borderColor: palette.line, borderRadius: 10, color: palette.ink,
    textAlign: 'center', paddingHorizontal: 4, paddingVertical: 10, fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  actionColumn: { width: 44 },
  check: { width: 44, height: 46, justifyContent: 'center', alignItems: 'center', backgroundColor: palette.input,
    borderRadius: 10, borderWidth: 1, borderColor: palette.line },
  checked: { backgroundColor: palette.accent, borderColor: palette.accent },
  checkText: { color: '#A5B2A8', fontSize: 21, fontWeight: '700' },
  checkedText: { color: palette.paper },
  deleteColumn: { width: 32, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  deleteText: { color: palette.muted, fontSize: 22 },
});
