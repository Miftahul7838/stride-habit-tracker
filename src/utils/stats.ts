import { Habit, HabitLogs } from '../types/habit';
import { addDays, getDayOfWeek, getLastNDays, getTodayKey } from './date';

export function isHabitScheduledOn(habit: Habit, dateKey: string): boolean {
  const dow = getDayOfWeek(dateKey);
  return habit.frequencyDays.includes(dow);
}

export function getHabitCountOn(habit: Habit, logs: HabitLogs, dateKey: string): number {
  return logs[habit.id]?.[dateKey] ?? 0;
}

export function isHabitCompletedOn(habit: Habit, logs: HabitLogs, dateKey: string): boolean {
  const count = getHabitCountOn(habit, logs, dateKey);
  const target = habit.type === 'counter' ? Math.max(1, habit.targetCount) : 1;
  return count >= target;
}

/**
 * Calculates current streak for a habit (skipping unscheduled days).
 * If today is scheduled and not yet completed, continues counting from yesterday
 * so the user's active streak isn't prematurely zeroed before the day ends.
 */
export function getHabitCurrentStreak(habit: Habit, logs: HabitLogs): number {
  const todayKey = getTodayKey();
  let cursor = todayKey;
  let streak = 0;

  if (isHabitScheduledOn(habit, cursor) && !isHabitCompletedOn(habit, logs, cursor)) {
    cursor = addDays(cursor, -1);
  }

  for (let i = 0; i < 365; i++) {
    if (!isHabitScheduledOn(habit, cursor)) {
      cursor = addDays(cursor, -1);
      continue;
    }
    if (isHabitCompletedOn(habit, logs, cursor)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Calculates longest historical streak across the past 365 days.
 */
export function getHabitBestStreak(habit: Habit, logs: HabitLogs): number {
  const days = getLastNDays(365);
  let best = 0;
  let running = 0;

  for (const dateKey of days) {
    if (!isHabitScheduledOn(habit, dateKey)) {
      continue;
    }
    if (isHabitCompletedOn(habit, logs, dateKey)) {
      running += 1;
      if (running > best) best = running;
    } else {
      running = 0;
    }
  }

  return best;
}

export function getHabitTotalCompletions(habit: Habit, logs: HabitLogs): number {
  const habitLog = logs[habit.id];
  if (!habitLog) return 0;
  const target = habit.type === 'counter' ? Math.max(1, habit.targetCount) : 1;
  return Object.values(habitLog).filter((count) => count >= target).length;
}

export function getHabitCompletionRate(
  habit: Habit,
  logs: HabitLogs,
  windowDays: number = 30
): number {
  const days = getLastNDays(windowDays);
  let scheduled = 0;
  let completed = 0;

  for (const dateKey of days) {
    if (isHabitScheduledOn(habit, dateKey)) {
      scheduled += 1;
      if (isHabitCompletedOn(habit, logs, dateKey)) {
        completed += 1;
      }
    }
  }

  if (scheduled === 0) return 0;
  return Math.round((completed / scheduled) * 100);
}

export function getDayCompletionSummary(
  habits: Habit[],
  logs: HabitLogs,
  dateKey: string
): { completed: number; total: number; ratio: number } {
  const active = habits.filter((h) => !h.archived && isHabitScheduledOn(h, dateKey));
  const completed = active.filter((h) => isHabitCompletedOn(h, logs, dateKey)).length;
  const total = active.length;
  return {
    completed,
    total,
    ratio: total === 0 ? 0 : completed / total,
  };
}

export function getOverallStats(habits: Habit[], logs: HabitLogs) {
  const activeHabits = habits.filter((h) => !h.archived);

  let totalCompletions = 0;
  let bestStreak = 0;
  let activeStreaks = 0;

  for (const habit of activeHabits) {
    totalCompletions += getHabitTotalCompletions(habit, logs);
    const best = getHabitBestStreak(habit, logs);
    if (best > bestStreak) bestStreak = best;
    if (getHabitCurrentStreak(habit, logs) > 0) activeStreaks += 1;
  }

  // 30-day overall completion rate
  const last30 = getLastNDays(30);
  let scheduledSlots = 0;
  let completedSlots = 0;
  for (const day of last30) {
    const summary = getDayCompletionSummary(activeHabits, logs, day);
    scheduledSlots += summary.total;
    completedSlots += summary.completed;
  }

  const rate30d =
    scheduledSlots === 0 ? 0 : Math.round((completedSlots / scheduledSlots) * 100);

  return {
    totalCompletions,
    bestStreak,
    activeStreaks,
    rate30d,
  };
}
