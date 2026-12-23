export type TimeOfDay = 'anytime' | 'morning' | 'afternoon' | 'evening';

export type HabitType = 'boolean' | 'counter';

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sun ... 6 = Sat

export type ThemePreference = 'system' | 'light' | 'dark';

export interface Habit {
  id: string;
  name: string;
  description?: string;
  icon: string; // Ionicons glyph name
  color: string; // Hex accent color
  type: HabitType;
  targetCount: number; // 1 for boolean, N for counter
  unit?: string; // e.g., 'glasses', 'mins', 'pages'
  frequencyDays: DayOfWeek[]; // Days of week this habit is scheduled
  timeOfDay: TimeOfDay;
  createdAt: string; // ISO string
  archived?: boolean;
}

/**
 * Maps YYYY-MM-DD (local date) -> completion count for a given habit.
 * For boolean habits, 0 = incomplete, 1 = complete.
 * For counter habits, 0..N where >= habit.targetCount counts as complete.
 */
export type HabitLogs = Record<string, Record<string, number>>; // habitId -> { [dateKey]: count }

export interface AppSettings {
  theme: ThemePreference;
  hapticsEnabled: boolean;
  weekStartsOnMonday: boolean;
}

export interface HabitTemplate {
  name: string;
  description: string;
  icon: string;
  color: string;
  type: HabitType;
  targetCount: number;
  unit?: string;
  timeOfDay: TimeOfDay;
}
