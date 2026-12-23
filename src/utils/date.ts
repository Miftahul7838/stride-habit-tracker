import { DayOfWeek } from '../types/habit';

/**
 * Formats a Date object as local YYYY-MM-DD (never UTC-shifted).
 */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a local YYYY-MM-DD key back into a local Date at noon (avoids DST edge cases).
 */
export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function addDays(dateKey: string, delta: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return toDateKey(date);
}

export function getDayOfWeek(dateKey: string): DayOfWeek {
  return parseDateKey(dateKey).getDay() as DayOfWeek;
}

export function getLastNDays(n: number, endDateKey: string = getTodayKey()): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(addDays(endDateKey, -i));
  }
  return days;
}

export function getWeekDates(
  referenceDateKey: string,
  weekStartsOnMonday: boolean
): string[] {
  const ref = parseDateKey(referenceDateKey);
  const currentDay = ref.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const diffToStart = weekStartsOnMonday
    ? currentDay === 0
      ? -6
      : 1 - currentDay
    : -currentDay;

  const startKey = addDays(referenceDateKey, diffToStart);
  return Array.from({ length: 7 }, (_, idx) => addDays(startKey, idx));
}

export function getMonthGrid(year: number, monthIndex: number, weekStartsOnMonday: boolean): (string | null)[] {
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0);
  const daysInMonth = new Date(year, monthIndex + 1, 0, 12, 0, 0).getDate();
  const firstWeekday = firstDay.getDay();

  const leadingBlanks = weekStartsOnMonday
    ? firstWeekday === 0
      ? 6
      : firstWeekday - 1
    : firstWeekday;

  const cells: (string | null)[] = [];
  for (let i = 0; i < leadingBlanks; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(toDateKey(new Date(year, monthIndex, day, 12, 0, 0)));
  }
  return cells;
}

export function formatReadableDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const todayKey = getTodayKey();
  if (dateKey === todayKey) {
    return `Today, ${date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })}`;
  }
  if (dateKey === addDays(todayKey, -1)) {
    return `Yesterday, ${date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })}`;
  }
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function formatMonthYear(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1, 12, 0, 0).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}
