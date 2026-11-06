import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton, Screen, Stat, Tag, palette, ui } from '@/components/gym/ui';
import { useWorkouts } from '@/hooks/use-workouts';
import { completedSets, durationMinutes, formatDate, plural } from '@/lib/workouts';

export default function HomeScreen() {
  const { journal, start } = useWorkouts();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);
  const week = journal.history.filter((workout) => Date.parse(workout.finishedAt!) >= now - 7 * 86400000);
  const weekSets = week.reduce((count, workout) => count + completedSets(workout).length, 0);

  function openWorkout() {
    start();
    router.push('/workout');
  }

  return (
    <Screen>
      <View style={ui.between}>
        <View style={ui.row}>
          <View style={styles.logo}><Text style={styles.logoText}>G.</Text></View>
          <Text style={ui.eyebrow}>GYM LOG / ТВОЙ ДНЕВНИК</Text>
        </View>
        <Text style={ui.small}>{formatDate(new Date(now).toISOString())}</Text>
      </View>
      <View style={styles.heading}>
        <Text style={ui.title}>Мои тренировки</Text>
        <Text style={ui.body}>Каждый подход — часть твоего прогресса.</Text>
      </View>
      <View style={styles.hero}>
        <Tag>{journal.active ? 'ТРЕНИРОВКА В ПРОЦЕССЕ' : 'ТВОЯ СЛЕДУЮЩАЯ ТРЕНИРОВКА'}</Tag>
        <Text style={styles.heroTitle}>{journal.active ? journal.active.name || 'Текущая тренировка' : 'Время для себя.'}</Text>
        <Text style={styles.heroBody}>{journal.active
          ? 'Твои упражнения и подходы сохранены. Продолжи с того места, где остановился.'
          : 'Записывай упражнения, вес и повторения. История останется под рукой.'}</Text>
        <ActionButton label={journal.active ? 'Продолжить тренировку  →' : '＋ Начать тренировку'}
          onPress={openWorkout} style={styles.heroButton} />
      </View>
      <View style={ui.card}>
        <Text style={ui.eyebrow}>ПОСЛЕДНИЕ 7 ДНЕЙ</Text>
        <View style={ui.row}>
          <Stat value={week.length} label={plural(week.length, ['тренировка', 'тренировки', 'тренировок'])} />
          <View style={styles.statDivider} />
          <Stat value={weekSets} label={plural(weekSets, ['подход выполнен', 'подхода выполнено', 'подходов выполнено'])} />
        </View>
      </View>
      <View style={ui.between}>
        <Text style={ui.sectionTitle}>История</Text>
        <Text style={ui.small}>Всего: {journal.history.length}</Text>
      </View>
      {journal.history.length === 0 ? <View style={[ui.card, ui.empty]}>
        <Text style={ui.emptyMark}>≡</Text>
        <Text style={ui.strong}>Здесь начинается твоя история</Text>
        <Text style={[ui.body, ui.centered]}>Заверши первую тренировку — здесь появятся упражнения и все выполненные подходы.</Text>
      </View> : journal.history.map((workout) => <Pressable
        key={workout.id}
        accessibilityRole="button"
        accessibilityLabel={`Открыть тренировку ${workout.name}, ${formatDate(workout.startedAt)}`}
        onPress={() => router.push({ pathname: '/history/[id]', params: { id: workout.id } })}
        style={({ pressed }) => [ui.card, pressed && ui.pressed]}>
        <View style={ui.between}>
          <Text style={ui.eyebrow}>{formatDate(workout.startedAt).toLocaleUpperCase('ru-RU')}</Text>
          <Text style={ui.small}>{durationMinutes(workout)} мин</Text>
        </View>
        <View style={ui.between}>
          <Text style={[ui.sectionTitle, ui.flex]}>{workout.name}</Text>
          <Text style={styles.chevron}>›</Text>
        </View>
        <Text style={ui.small}>{workout.exercises.map((exercise) => exercise.name).join(' · ')}</Text>
        <Text style={styles.historySummary}>{workout.exercises.length} {plural(workout.exercises.length, ['упражнение', 'упражнения', 'упражнений'])}  /  {completedSets(workout).length} {plural(completedSets(workout).length, ['подход', 'подхода', 'подходов'])}</Text>
      </Pressable>)}
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { width: 34, height: 34, borderRadius: 11, backgroundColor: palette.ink, justifyContent: 'center', alignItems: 'center' },
  logoText: { color: palette.lime, fontSize: 22, fontWeight: '800' },
  heading: { gap: 8 },
  hero: { backgroundColor: palette.ink, borderRadius: 26, padding: 24, gap: 16 },
  heroTitle: { color: palette.paper, fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.7 },
  heroBody: { color: '#C0CDC7', fontSize: 15, lineHeight: 23 },
  heroButton: { backgroundColor: palette.accent, marginTop: 8 },
  statDivider: { width: 1, height: 42, backgroundColor: palette.line, marginHorizontal: 12 },
  chevron: { color: palette.accent, fontSize: 30 },
  historySummary: { color: palette.accent, fontSize: 12, fontWeight: '600' },
});
