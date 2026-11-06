import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, palette, Tag, ui } from './ui';

import { EXERCISES } from '@/data/exercises';
import { useWorkouts } from '@/hooks/use-workouts';
import { GROUPS, type ExerciseDefinition, type MuscleGroup } from '@/lib/workouts';

export function ExercisePicker({ visible, onClose, onSelect }: {
  visible: boolean; onClose: () => void; onSelect: (exercise: ExerciseDefinition) => void;
}) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<MuscleGroup | null>(null);
  const [custom, setCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customGroup, setCustomGroup] = useState<MuscleGroup>('Другое');
  const [perDumbbell, setPerDumbbell] = useState(false);
  const { journal } = useWorkouts();
  const available = new Map<string, ExerciseDefinition>();
  const previousExercises = journal.history.flatMap((workout) => workout.exercises);
  for (const exercise of [...EXERCISES, ...previousExercises, ...(journal.active?.exercises ?? [])]) {
    const key = `${exercise.name}:${exercise.group}:${exercise.weightHint}`;
    if (!available.has(key)) available.set(key, exercise);
  }
  const matches = Array.from(available.values()).filter((exercise) => (!group || exercise.group === group) &&
    exercise.name.toLocaleLowerCase('ru-RU').includes(query.trim().toLocaleLowerCase('ru-RU')));

  function close() {
    setQuery(''); setGroup(null); setCustom(false); setCustomName(''); setCustomGroup('Другое'); setPerDumbbell(false);
    onClose();
  }

  function select(exercise: ExerciseDefinition) {
    onSelect(exercise);
    close();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView style={ui.screen}>
        <KeyboardAvoidingView style={ui.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.header}>
            <Text style={ui.sectionTitle}>{custom ? 'Своё упражнение' : 'Добавить упражнение'}</Text>
            <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Закрыть выбор упражнений" style={styles.close}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.content}>
            {custom ? <>
              <Text style={ui.strong}>Название</Text>
              <TextInput accessibilityLabel="Название своего упражнения" value={customName} onChangeText={setCustomName}
                maxLength={100} placeholder="Например, жим в тренажёре" placeholderTextColor={palette.muted} style={ui.input} />
              <Text style={ui.strong}>Группа мышц</Text>
              <View style={styles.chips}>
                {GROUPS.map((item) => <GroupChip key={item} label={item} selected={customGroup === item} onPress={() => setCustomGroup(item)} />)}
              </View>
              <Text style={ui.strong}>Как записывать вес</Text>
              <GroupChip label="Общий вес снаряда" selected={!perDumbbell} onPress={() => setPerDumbbell(false)} />
              <GroupChip label="Вес одной гантели" selected={perDumbbell} onPress={() => setPerDumbbell(true)} />
              <ActionButton label="Добавить в тренировку" disabled={!customName.trim()} onPress={() => select({
                name: customName.trim(), group: customGroup,
                weightHint: perDumbbell ? 'Вес одной гантели, кг' : 'Общий вес снаряда, кг',
              })} />
              <ActionButton label="Вернуться к каталогу" secondary onPress={() => setCustom(false)} />
            </> : <>
              <TextInput accessibilityLabel="Поиск упражнения" value={query} onChangeText={setQuery} placeholder="Найти упражнение"
                placeholderTextColor={palette.muted} style={ui.input} autoCorrect={false} clearButtonMode="while-editing" />
              <View style={styles.chips}>
                <GroupChip label="Все" selected={group === null} onPress={() => setGroup(null)} />
                {GROUPS.map((item) =>
                  <GroupChip key={item} label={item} selected={group === item} onPress={() => setGroup(item)} />)}
              </View>
              <ActionButton label="＋ Создать своё упражнение" secondary onPress={() => { setCustomName(query); setCustom(true); }} />
              {matches.length === 0 && <Text style={[ui.body, ui.centered]}>Не нашли упражнение. Добавь своё выше.</Text>}
              {matches.map((exercise) => <Pressable key={`${exercise.name}:${exercise.group}:${exercise.weightHint}`} onPress={() => select(exercise)}
                accessibilityRole="button" accessibilityLabel={`Добавить: ${exercise.name}`} style={({ pressed }) => [styles.exercise, pressed && ui.pressed]}>
                <View style={ui.flex}>
                  <Text style={ui.strong}>{exercise.name}</Text>
                  <Text style={[ui.small, { marginTop: 5 }]}>{exercise.weightHint}</Text>
                </View>
                <Tag>{exercise.group}</Tag>
              </Pressable>)}
            </>}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

function GroupChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }}
    style={[styles.chip, selected && styles.selectedChip]}>
    <Text style={[styles.chipText, selected && styles.selectedChipText]}>{label}</Text>
  </Pressable>;
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 22, paddingTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  closeText: { fontSize: 30, color: palette.muted },
  content: { padding: 22, gap: 16, paddingBottom: 40, maxWidth: 700, width: '100%', alignSelf: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12,
    borderWidth: 1, borderColor: palette.line, backgroundColor: palette.paper, justifyContent: 'center' },
  selectedChip: { backgroundColor: palette.accent, borderColor: palette.accent },
  chipText: { color: palette.muted, fontSize: 13, fontWeight: '600' },
  selectedChipText: { color: palette.paper },
  exercise: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 17,
    backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line, borderRadius: 16 },
});
