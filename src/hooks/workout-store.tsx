import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { WorkoutContext, type LoadStatus, type SaveStatus, type WorkoutStore } from '@/lib/workout-context';

import {
  EMPTY_JOURNAL, createExercise, createSet, createWorkout, finishWorkout, parseJournal,
  type Journal, type Workout,
} from '@/lib/workouts';

const STORAGE_KEY = '@gym-log/journal/v1';
export function WorkoutProvider({ children }: { children: ReactNode }) {
  const [journal, setJournal] = useState<Journal>(EMPTY_JOURNAL);
  const current = useRef(journal);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const saveQueue = useRef(Promise.resolve());
  const revision = useRef(0);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      const restored = raw === null ? { ...EMPTY_JOURNAL, history: [] } : parseJournal(raw);
      if (cancelled) return;
      current.current = restored;
      setJournal(restored);
      setLoadStatus('ready');
    }).catch(() => {
      if (!cancelled) setLoadStatus('error');
    });
    return () => { cancelled = true; };
  }, [loadAttempt]);

  function persist(next: Journal) {
    const thisRevision = ++revision.current;
    const serialized = JSON.stringify(next);
    setSaveStatus('saving');
    // Serialize writes so an older update can never replace newer training data.
    saveQueue.current = saveQueue.current.catch(() => {}).then(async () => {
      await AsyncStorage.setItem(STORAGE_KEY, serialized);
    }).then(() => {
      if (revision.current === thisRevision) setSaveStatus('saved');
    }).catch(() => {
      if (revision.current === thisRevision) setSaveStatus('error');
    });
  }

  function commit(next: Journal) {
    if (loadStatus !== 'ready') return;
    current.current = next;
    setJournal(next);
    persist(next);
  }

  function updateActive(update: (workout: Workout) => Workout) {
    const active = current.current.active;
    if (active) commit({ ...current.current, active: update(active) });
  }

  const store: WorkoutStore = {
    journal, loadStatus, saveStatus,
    retryLoad() { setLoadStatus('loading'); setLoadAttempt((attempt) => attempt + 1); },
    retrySave() { if (loadStatus === 'ready') persist(current.current); },
    start() {
      if (!current.current.active) commit({ ...current.current, active: createWorkout() });
    },
    rename(name) { updateActive((workout) => ({ ...workout, name })); },
    addExercise(definition) {
      updateActive((workout) => ({ ...workout, exercises: [...workout.exercises, createExercise(definition)] }));
    },
    removeExercise(id) {
      updateActive((workout) => ({ ...workout, exercises: workout.exercises.filter((exercise) => exercise.id !== id) }));
    },
    addSet(exerciseId) {
      updateActive((workout) => ({ ...workout, exercises: workout.exercises.map((exercise) =>
        exercise.id === exerciseId
          ? { ...exercise, sets: [...exercise.sets, createSet(exercise.sets.at(-1))] }
          : exercise) }));
    },
    changeSet(exerciseId, setId, changes) {
      updateActive((workout) => ({ ...workout, exercises: workout.exercises.map((exercise) =>
        exercise.id === exerciseId ? { ...exercise, sets: exercise.sets.map((set) =>
          set.id === setId ? { ...set, ...changes } : set) } : exercise) }));
    },
    removeSet(exerciseId, setId) {
      updateActive((workout) => ({ ...workout, exercises: workout.exercises.map((exercise) =>
        exercise.id === exerciseId ? { ...exercise, sets: exercise.sets.filter((set) => set.id !== setId) } : exercise) }));
    },
    finish() {
      const active = current.current.active;
      if (!active) return null;
      const finished = finishWorkout(active);
      if (!finished) return null;
      commit({ ...current.current, active: null, history: [finished, ...current.current.history] });
      return finished.id;
    },
    discard() { commit({ ...current.current, active: null }); },
    deleteWorkout(id) { commit({ ...current.current, history: current.current.history.filter((workout) => workout.id !== id) }); },
  };

  return <WorkoutContext.Provider value={store}>{children}</WorkoutContext.Provider>;
}
