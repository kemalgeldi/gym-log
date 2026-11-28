# Gym Log

Gym Log is a mobile workout journal for recording exercises, weights, and reps. It saves sessions on the device so you can resume a workout and check your previous sets at the gym.

<!--
Add three iPhone screenshots under docs/screenshots/:
- active-workout.png
- exercise-picker.png
- workout-history.png
-->

## Features

- Start and name a workout.
- Pick exercises from the catalog or add your own.
- Log weights and reps, then mark each completed set.
- Copy values from the previous set when adding a new one.
- See your last recorded results for an exercise during a workout.
- Resume a draft after closing the app.
- Browse completed workouts and review individual sets.

## Stack

- React Native and TypeScript for the app and workout logic.
- Expo SDK 58 and Expo Router for screens and navigation.
- AsyncStorage for workout history and the active draft.

## Project structure

```text
src/
  app/
    index.tsx           Workout home and history
    workout.tsx         Active workout
    history/[id].tsx    Completed workout details
  components/gym/       Exercise picker, cards, and form controls
  data/exercises.ts     Built-in exercise catalog
  hooks/                Journal state, persistence, and screen hooks
  lib/workouts.ts       Workout types, validation, and completion
```

## Quick start

Use Node.js 22.18 or a later 22.x release. Install dependencies and start the Expo dev server.

```bash
npm ci
npm start
```

Open the terminal QR code with Expo Go on an iPhone on the same network. If the phone cannot reach the dev server over the local network, use `npm run start:tunnel`.

## Checks

```bash
npm test
npx tsc --noEmit
npm run lint
npx expo-doctor
```

The workout tests cover valid sets, workout completion, and loading saved journal data.
