import { createContext } from 'react';

import type { ExerciseDefinition, Journal, WorkoutSet } from './workouts';

export type SaveStatus = 'saved' | 'saving' | 'error';
export type LoadStatus = 'loading' | 'ready' | 'error';

export type WorkoutStore = {
  journal: Journal;
  loadStatus: LoadStatus;
  saveStatus: SaveStatus;
  retryLoad: () => void;
  retrySave: () => void;
  start: () => void;
  rename: (name: string) => void;
  addExercise: (exercise: ExerciseDefinition) => void;
  removeExercise: (id: string) => void;
  addSet: (exerciseId: string) => void;
  changeSet: (exerciseId: string, setId: string, changes: Partial<WorkoutSet>) => void;
  removeSet: (exerciseId: string, setId: string) => void;
  finish: () => string | null;
  discard: () => void;
  deleteWorkout: (id: string) => void;
};

export const WorkoutContext = createContext<WorkoutStore | null>(null);
