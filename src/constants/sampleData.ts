import { Habit, HabitLogs } from '../types/habit';
import { addDays, getTodayKey } from '../utils/date';

export function createSampleData(): { habits: Habit[]; logs: HabitLogs } {
  const today = getTodayKey();
  const createdAt = new Date().toISOString();

  const habits: Habit[] = [
    {
      id: 'habit-water',
      name: 'Drink Water',
      description: 'Stay hydrated throughout the day',
      icon: 'water-outline',
      color: '#06B6D4',
      type: 'counter',
      targetCount: 8,
      unit: 'glasses',
      frequencyDays: [0, 1, 2, 3, 4, 5, 6],
      timeOfDay: 'anytime',
      createdAt,
    },
    {
      id: 'habit-walk',
      name: 'Morning Walk',
      description: '20 minutes of fresh air and sunlight',
      icon: 'walk-outline',
      color: '#10B981',
      type: 'boolean',
      targetCount: 1,
      frequencyDays: [0, 1, 2, 3, 4, 5, 6],
      timeOfDay: 'morning',
      createdAt,
    },
    {
      id: 'habit-read',
      name: 'Read a Book',
      description: 'Unwind with 20 pages before sleep',
      icon: 'book-outline',
      color: '#6366F1',
      type: 'counter',
      targetCount: 20,
      unit: 'pages',
      frequencyDays: [0, 1, 2, 3, 4, 5, 6],
      timeOfDay: 'evening',
      createdAt,
    },
    {
      id: 'habit-workout',
      name: 'Strength Workout',
      description: 'Focused 45-min training session',
      icon: 'barbell-outline',
      color: '#F97316',
      type: 'boolean',
      targetCount: 1,
      frequencyDays: [1, 3, 5, 6],
      timeOfDay: 'afternoon',
      createdAt,
    },
    {
      id: 'habit-meditate',
      name: 'Mindful Breathing',
      description: '10 minutes of calm focus',
      icon: 'leaf-outline',
      color: '#8B5CF6',
      type: 'boolean',
      targetCount: 1,
      frequencyDays: [0, 1, 2, 3, 4, 5, 6],
      timeOfDay: 'morning',
      createdAt,
    },
  ];

  // Seed realistic 21-day history so charts, streaks, and heatmaps look alive immediately
  const logs: HabitLogs = {
    'habit-water': {},
    'habit-walk': {},
    'habit-read': {},
    'habit-workout': {},
    'habit-meditate': {},
  };

  for (let offset = 1; offset <= 21; offset++) {
    const key = addDays(today, -offset);
    if (offset <= 6 || offset % 3 !== 0) {
      logs['habit-water'][key] = 8;
    } else {
      logs['habit-water'][key] = 5;
    }

    if (offset <= 4 || offset % 4 !== 0) {
      logs['habit-walk'][key] = 1;
    }

    if (offset <= 5 || offset % 2 === 0) {
      logs['habit-read'][key] = 20;
    } else {
      logs['habit-read'][key] = 10;
    }

    if (offset % 2 === 1 || offset <= 3) {
      logs['habit-workout'][key] = 1;
    }

    if (offset <= 7 || offset % 3 === 1) {
      logs['habit-meditate'][key] = 1;
    }
  }

  // Partial progress for today so user can immediately tap to complete
  logs['habit-water'][today] = 5;
  logs['habit-walk'][today] = 1;
  logs['habit-meditate'][today] = 1;

  return { habits, logs };
}
