import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { ExerciseCard } from '@/components/gym/exercise-card';
import { ExercisePicker } from '@/components/gym/exercise-picker';
import { ActionButton, BackButton, Screen, Stat, palette, ui } from '@/components/gym/ui';
import { useWorkouts } from '@/hooks/use-workouts';
import { completedSets, plural } from '@/lib/workouts';

export default function WorkoutScreen() {
  const { journal, rename, addExercise, finish, discard } = useWorkouts();
  const [pickerVisible, setPickerVisible] = useState(false);
  const active = journal.active;

  if (!active) return <Screen>
    <BackButton label="На главную" onPress={() => router.replace('/')} />
    <Text style={ui.title}>Тренировка не начата</Text>
    <Text style={ui.body}>Начни новую тренировку на главном экране.</Text>
  </Screen>;

  const count = completedSets(active).length;

  function finishAndOpen() {
    const id = finish();
    if (id) router.replace({ pathname: '/history/[id]', params: { id } });
  }

  function confirmFinish() {
    const hasUnfinished = active!.exercises.some((exercise) => exercise.sets.some((set) => !set.completed));
    if (hasUnfinished) {
      Alert.alert('Завершить тренировку?', 'В историю попадут только подходы с зелёной галочкой. Неотмеченные подходы не сохранятся в истории.', [
        { text: 'Продолжить тренировку', style: 'cancel' },
        { text: 'Завершить', onPress: finishAndOpen },
      ]);
    } else finishAndOpen();
  }

  function confirmDiscard() {
    Alert.alert('Отменить тренировку?', 'Упражнения и подходы текущей тренировки будут удалены.', [
      { text: 'Продолжить', style: 'cancel' },
      { text: 'Удалить тренировку', style: 'destructive', onPress: () => { discard(); router.replace('/'); } },
    ]);
  }

  return (
    <Screen footer={<>
      <ActionButton label={`Завершить · ${count} ${plural(count, ['подход', 'подхода', 'подходов'])}`} disabled={count === 0} onPress={confirmFinish} />
      {count === 0 && <Text style={[ui.small, ui.centered]}>Запиши подход и отметь его галочкой.</Text>}
    </>}>
      <BackButton label="Мои тренировки" onPress={() => router.replace('/')} />
      <View style={styles.heading}>
        <Text style={ui.eyebrow}>ТЕКУЩАЯ ТРЕНИРОВКА</Text>
        <TextInput accessibilityLabel="Название тренировки" value={active.name} onChangeText={rename}
          placeholder="Название тренировки" placeholderTextColor={palette.muted} maxLength={80}
          style={styles.titleInput} returnKeyType="done" />
        <Text style={ui.small}>Начата в {new Date(active.startedAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })} · название можно изменить</Text>
      </View>
      <View style={[ui.card, ui.row]}>
        <Stat value={active.exercises.length} label={plural(active.exercises.length, ['упражнение', 'упражнения', 'упражнений'])} />
        <Stat value={count} label={plural(count, ['подход выполнен', 'подхода выполнено', 'подходов выполнено'])} />
      </View>
      {active.exercises.length === 0 ? <View style={[ui.card, ui.empty]}>
        <Text style={ui.emptyMark}>＋</Text>
        <Text style={ui.strong}>С какого упражнения начнём?</Text>
        <Text style={[ui.body, ui.centered]}>Выбери упражнение из каталога или добавь своё.</Text>
      </View> : <>
        <View style={ui.between}>
          <Text style={ui.sectionTitle}>Упражнения</Text>
          <Text style={ui.small}>✓ = подход выполнен</Text>
        </View>
        {active.exercises.map((exercise, index) => <ExerciseCard key={exercise.id} exercise={exercise} number={index + 1} />)}
      </>}
      <ActionButton label="＋ Добавить упражнение" secondary onPress={() => setPickerVisible(true)} />
      <ActionButton label="Отменить тренировку" danger onPress={confirmDiscard} />
      <ExercisePicker visible={pickerVisible} onClose={() => setPickerVisible(false)} onSelect={addExercise} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 8 },
  titleInput: { color: palette.ink, fontSize: 28, fontWeight: '700', paddingVertical: 8,
    borderBottomWidth: 1, borderColor: palette.line, minHeight: 52, letterSpacing: -0.5 },
});
