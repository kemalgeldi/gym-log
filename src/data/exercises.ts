import type { ExerciseDefinition } from '@/lib/workouts';

const total = 'Общий вес снаряда, кг';
const dumbbell = 'Вес одной гантели, кг';
const bodyweight = 'Дополнительный вес, кг · без отягощения — 0';

export const EXERCISES: ExerciseDefinition[] = [
  { name: 'Жим гантелей лёжа', group: 'Грудь', weightHint: dumbbell },
  { name: 'Жим штанги лёжа', group: 'Грудь', weightHint: total },
  { name: 'Жим гантелей на наклонной скамье', group: 'Грудь', weightHint: dumbbell },
  { name: 'Разведение гантелей лёжа', group: 'Грудь', weightHint: dumbbell },
  { name: 'Отжимания', group: 'Грудь', weightHint: bodyweight },
  { name: 'Тяга верхнего блока', group: 'Спина', weightHint: total },
  { name: 'Тяга горизонтального блока', group: 'Спина', weightHint: total },
  { name: 'Тяга гантели в наклоне', group: 'Спина', weightHint: dumbbell },
  { name: 'Подтягивания', group: 'Спина', weightHint: bodyweight },
  { name: 'Становая тяга', group: 'Спина', weightHint: total },
  { name: 'Приседания со штангой', group: 'Ноги', weightHint: total },
  { name: 'Жим ногами', group: 'Ноги', weightHint: total },
  { name: 'Выпады с гантелями', group: 'Ноги', weightHint: dumbbell },
  { name: 'Разгибание ног', group: 'Ноги', weightHint: total },
  { name: 'Сгибание ног', group: 'Ноги', weightHint: total },
  { name: 'Жим гантелей сидя', group: 'Плечи', weightHint: dumbbell },
  { name: 'Подъём гантелей в стороны', group: 'Плечи', weightHint: dumbbell },
  { name: 'Подъём гантелей на бицепс', group: 'Руки', weightHint: dumbbell },
  { name: 'Молотковые сгибания', group: 'Руки', weightHint: dumbbell },
  { name: 'Подъём штанги на бицепс', group: 'Руки', weightHint: total },
  { name: 'Разгибание рук на блоке', group: 'Руки', weightHint: total },
  { name: 'Отжимания на брусьях', group: 'Руки', weightHint: bodyweight },
  { name: 'Скручивания', group: 'Пресс', weightHint: bodyweight },
  { name: 'Подъём коленей в висе', group: 'Пресс', weightHint: bodyweight },
];
