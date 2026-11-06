export type MuscleGroup = 'Грудь' | 'Спина' | 'Ноги' | 'Плечи' | 'Руки' | 'Пресс' | 'Другое';

export type ExerciseDefinition = {
  name: string;
  group: MuscleGroup;
  weightHint: string;
};

export type WorkoutSet = {
  id: string;
  weight: string;
  reps: string;
  completed: boolean;
};

export type WorkoutExercise = ExerciseDefinition & {
  id: string;
  sets: WorkoutSet[];
};

export type Workout = {
  id: string;
  name: string;
  startedAt: string;
  finishedAt?: string;
  exercises: WorkoutExercise[];
};

export type Journal = {
  version: 1;
  active: Workout | null;
  history: Workout[];
};

export const EMPTY_JOURNAL: Journal = { version: 1, active: null, history: [] };
export const GROUPS: MuscleGroup[] = ['Грудь', 'Спина', 'Ноги', 'Плечи', 'Руки', 'Пресс', 'Другое'];

export function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`;
}

export function createWorkout(): Workout {
  const now = new Date();
  return {
    id: makeId(),
    name: `Тренировка ${now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}`,
    startedAt: now.toISOString(),
    exercises: [],
  };
}

export function createSet(previous?: WorkoutSet): WorkoutSet {
  return { id: makeId(), weight: previous?.weight ?? '', reps: previous?.reps ?? '', completed: false };
}

export function createExercise(definition: ExerciseDefinition): WorkoutExercise {
  return { ...definition, id: makeId(), sets: [createSet()] };
}

export function parseSet(set: Pick<WorkoutSet, 'weight' | 'reps'>) {
  const weightText = set.weight.trim().replace(',', '.');
  const repsText = set.reps.trim();
  if (!/^\d+(\.\d{0,2})?$/.test(weightText) || !/^\d+$/.test(repsText)) return null;
  const weight = Number(weightText);
  const reps = Number(repsText);
  if (weight < 0 || weight > 2000 || reps < 1 || reps > 999) return null;
  return { weight, reps };
}

export function completedSets(workout: Workout) {
  return workout.exercises.flatMap((exercise) => exercise.sets.filter((set) => set.completed && parseSet(set)));
}

export function finishWorkout(workout: Workout, finishedAt = new Date().toISOString()): Workout | null {
  const exercises = workout.exercises
    .map((exercise) => ({
      ...exercise,
      sets: exercise.sets.filter((set) => set.completed && parseSet(set)),
    }))
    .filter((exercise) => exercise.sets.length > 0);
  if (exercises.length === 0) return null;
  return { ...workout, name: workout.name.trim() || 'Тренировка', exercises, finishedAt };
}

export function plural(number: number, forms: [string, string, string]) {
  const lastTwo = Math.abs(number) % 100;
  const last = lastTwo % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return forms[2];
  if (last === 1) return forms[0];
  if (last >= 2 && last <= 4) return forms[1];
  return forms[2];
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

export function formatNumber(number: number) {
  return number.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
}

export function durationMinutes(workout: Workout) {
  if (!workout.finishedAt) return 0;
  return Math.max(1, Math.round((Date.parse(workout.finishedAt) - Date.parse(workout.startedAt)) / 60000));
}

// Validate stored data before rendering it; damaged data must never be overwritten silently.
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isWorkout(value: unknown, finished: boolean): value is Workout {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.name !== 'string' ||
      typeof value.startedAt !== 'string' || !Number.isFinite(Date.parse(value.startedAt)) ||
      !Array.isArray(value.exercises)) return false;
  if (finished && (typeof value.finishedAt !== 'string' || !Number.isFinite(Date.parse(value.finishedAt)))) return false;
  if (!finished && value.finishedAt !== undefined) return false;
  return value.exercises.every((exercise: unknown) => {
    if (!isRecord(exercise) || typeof exercise.id !== 'string' || typeof exercise.name !== 'string' ||
        !GROUPS.includes(exercise.group as MuscleGroup) || typeof exercise.weightHint !== 'string' ||
        !Array.isArray(exercise.sets)) return false;
    return exercise.sets.every((set: unknown) => isRecord(set) && typeof set.id === 'string' &&
      typeof set.weight === 'string' && typeof set.reps === 'string' && typeof set.completed === 'boolean' &&
      (!set.completed || parseSet({ weight: set.weight, reps: set.reps }) !== null) &&
      (!finished || set.completed));
  });
}

export function parseJournal(raw: string): Journal {
  const data: unknown = JSON.parse(raw);
  if (!isRecord(data) || data.version !== 1 || (data.active !== null && !isWorkout(data.active, false)) ||
      !Array.isArray(data.history) || !data.history.every((workout: unknown) => isWorkout(workout, true))) {
    throw new Error('Не удалось прочитать сохранённые тренировки. Данные сохранены без изменений.');
  }
  return data as Journal;
}
