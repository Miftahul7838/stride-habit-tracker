import { DayOfWeek, HabitTemplate, TimeOfDay } from '../types/habit';

export const HABIT_COLORS = [
  '#6366F1', // Indigo
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#8B5CF6', // Violet
  '#F97316', // Orange
  '#EF4444', // Rose
];

export const HABIT_ICONS = [
  'water-outline',
  'walk-outline',
  'book-outline',
  'barbell-outline',
  'leaf-outline',
  'moon-outline',
  'journal-outline',
  'code-slash-outline',
  'musical-notes-outline',
  'heart-outline',
  'bicycle-outline',
  'cafe-outline',
  'bulb-outline',
  'brush-outline',
  'nutrition-outline',
  'sparkles-outline',
];

export const TIME_OF_DAY_OPTIONS: {
  key: TimeOfDay;
  label: string;
  icon: string;
}[] = [
  { key: 'anytime', label: 'Anytime', icon: 'time-outline' },
  { key: 'morning', label: 'Morning', icon: 'sunny-outline' },
  { key: 'afternoon', label: 'Afternoon', icon: 'partly-sunny-outline' },
  { key: 'evening', label: 'Evening', icon: 'moon-outline' },
];

export const ALL_DAYS: DayOfWeek[] = [0, 1, 2, 3, 4, 5, 6];

export const DAY_LABELS: Record<DayOfWeek, { short: string; letter: string }> = {
  0: { short: 'Sun', letter: 'S' },
  1: { short: 'Mon', letter: 'M' },
  2: { short: 'Tue', letter: 'T' },
  3: { short: 'Wed', letter: 'W' },
  4: { short: 'Thu', letter: 'T' },
  5: { short: 'Fri', letter: 'F' },
  6: { short: 'Sat', letter: 'S' },
};

export const HABIT_TEMPLATES: HabitTemplate[] = [
  {
    name: 'Drink Water',
    description: 'Stay hydrated throughout the day',
    icon: 'water-outline',
    color: '#06B6D4',
    type: 'counter',
    targetCount: 8,
    unit: 'glasses',
    timeOfDay: 'anytime',
  },
  {
    name: 'Morning Walk',
    description: 'Get sunlight and move outside',
    icon: 'walk-outline',
    color: '#10B981',
    type: 'boolean',
    targetCount: 1,
    timeOfDay: 'morning',
  },
  {
    name: 'Read 20 Pages',
    description: 'Read a book before bed',
    icon: 'book-outline',
    color: '#6366F1',
    type: 'counter',
    targetCount: 20,
    unit: 'pages',
    timeOfDay: 'evening',
  },
  {
    name: 'Meditate',
    description: '10 minutes of mindful breathing',
    icon: 'leaf-outline',
    color: '#8B5CF6',
    type: 'boolean',
    targetCount: 1,
    timeOfDay: 'morning',
  },
  {
    name: 'Workout',
    description: 'Strength or cardio session',
    icon: 'barbell-outline',
    color: '#F97316',
    type: 'boolean',
    targetCount: 1,
    timeOfDay: 'afternoon',
  },
  {
    name: 'Daily Journal',
    description: 'Write 3 things you are grateful for',
    icon: 'journal-outline',
    color: '#EC4899',
    type: 'boolean',
    targetCount: 1,
    timeOfDay: 'evening',
  },
];
