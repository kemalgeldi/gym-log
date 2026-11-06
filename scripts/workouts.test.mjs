import assert from 'node:assert/strict';
import test from 'node:test';

import { createExercise, createSet, createWorkout, finishWorkout, parseJournal, parseSet } from '../src/lib/workouts.ts';

function workoutWithSets(sets) {
  return { ...createWorkout(), exercises: [{
    ...createExercise({ name: 'Жим гантелей лёжа', group: 'Грудь', weightHint: 'Вес одной гантели, кг' }),
    sets,
  }] };
}

test('accepts decimal comma and zero additional weight', () => {
  assert.deepEqual(parseSet({ weight: '12,5', reps: '10' }), { weight: 12.5, reps: 10 });
  assert.deepEqual(parseSet({ weight: '0', reps: '8' }), { weight: 0, reps: 8 });
});

test('rejects missing, negative, non-finite and fractional repetition values', () => {
  for (const values of [
    { weight: '', reps: '10' }, { weight: '-5', reps: '10' }, { weight: 'Infinity', reps: '10' },
    { weight: '20', reps: '0' }, { weight: '20', reps: '2.5' }, { weight: '12,5,5', reps: '10' },
  ]) assert.equal(parseSet(values), null);
});

test('finishing includes only valid completed sets, without changing the draft', () => {
  const draft = workoutWithSets([
    { ...createSet(), weight: '20', reps: '10', completed: true },
    { ...createSet(), weight: '20', reps: '9', completed: false },
    { ...createSet(), weight: '', reps: '8', completed: true },
  ]);
  const saved = finishWorkout(draft);
  assert.equal(saved.exercises[0].sets.length, 1);
  assert.equal(saved.exercises[0].sets[0].reps, '10');
  assert.equal(draft.exercises[0].sets.length, 3);
  assert.equal(draft.finishedAt, undefined);
});

test('prevents an empty workout from entering history', () => {
  assert.equal(finishWorkout(createWorkout()), null);
  assert.equal(finishWorkout(workoutWithSets([createSet()])), null);
});

test('restores an incomplete workout and saved history from storage', () => {
  const active = workoutWithSets([{ ...createSet(), weight: '12,', reps: '', completed: false }]);
  const finished = finishWorkout(workoutWithSets([{ ...createSet(), weight: '0', reps: '15', completed: true }]));
  const journal = { version: 1, active, history: [finished] };
  assert.deepEqual(parseJournal(JSON.stringify(journal)), journal);
});

test('rejects corrupted data and unsupported storage versions', () => {
  assert.throws(() => parseJournal('not json'));
  assert.throws(() => parseJournal(JSON.stringify({ version: 2, active: null, history: [] })));
  assert.throws(() => parseJournal(JSON.stringify({ version: 1, active: { exercises: [] }, history: [] })));
  const broken = workoutWithSets([{ ...createSet(), weight: '-1', reps: '5', completed: true }]);
  assert.throws(() => parseJournal(JSON.stringify({ version: 1, active: broken, history: [] })));
});
