import { useContext } from 'react';

import { WorkoutContext } from '@/lib/workout-context';

export function useWorkouts() {
  const store = useContext(WorkoutContext);
  if (!store) throw new Error('WorkoutProvider is missing');
  return store;
}
