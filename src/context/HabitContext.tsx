import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

import { AppSettings, Habit, HabitLogs } from '../types/habit';
import { darkTheme, lightTheme, ThemeColors } from '../constants/theme';
import { createSampleData } from '../constants/sampleData';

const STORAGE_KEYS = {
  HABITS: '@stride_habits_v1',
  LOGS: '@stride_logs_v1',
  SETTINGS: '@stride_settings_v1',
  INITIALIZED: '@stride_initialized_v1',
} as const;

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  hapticsEnabled: true,
  weekStartsOnMonday: true,
};

interface HabitContextValue {
  habits: Habit[];
  logs: HabitLogs;
  settings: AppSettings;
  colors: ThemeColors;
  isLoading: boolean;
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => void;
  updateHabit: (id: string, updates: Partial<Omit<Habit, 'id' | 'createdAt'>>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitOnDate: (habitId: string, dateKey: string) => void;
  incrementHabitOnDate: (habitId: string, dateKey: string, delta?: number) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  loadSampleData: () => void;
  clearAllData: () => void;
  triggerHaptic: (kind?: 'light' | 'medium' | 'success') => void;
}

const HabitContext = createContext<HabitContextValue | null>(null);

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLogs>({});
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function hydrate() {
      try {
        const [initialized, rawHabits, rawLogs, rawSettings] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.INITIALIZED),
          AsyncStorage.getItem(STORAGE_KEYS.HABITS),
          AsyncStorage.getItem(STORAGE_KEYS.LOGS),
          AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
        ]);

        if (!mounted) return;

        if (rawSettings) {
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) });
        }

        if (!initialized) {
          const sample = createSampleData();
          setHabits(sample.habits);
          setLogs(sample.logs);
          await Promise.all([
            AsyncStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(sample.habits)),
            AsyncStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(sample.logs)),
            AsyncStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true'),
          ]);
        } else {
          setHabits(rawHabits ? JSON.parse(rawHabits) : []);
          setLogs(rawLogs ? JSON.parse(rawLogs) : {});
        }
      } catch (err) {
        console.warn('Failed to load habit data:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  const persistHabits = useCallback((next: Habit[]) => {
    AsyncStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(next)).catch((err) =>
      console.warn('Failed to save habits:', err)
    );
  }, []);

  const persistLogs = useCallback((next: HabitLogs) => {
    AsyncStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(next)).catch((err) =>
      console.warn('Failed to save logs:', err)
    );
  }, []);

  const persistSettings = useCallback((next: AppSettings) => {
    AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(next)).catch((err) =>
      console.warn('Failed to save settings:', err)
    );
  }, []);

  const triggerHaptic = useCallback(
    (kind: 'light' | 'medium' | 'success' = 'light') => {
      if (!settings.hapticsEnabled) return;
      if (kind === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      } else if (kind === 'medium') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    },
    [settings.hapticsEnabled]
  );

  const addHabit = useCallback(
    (data: Omit<Habit, 'id' | 'createdAt'>) => {
      const newHabit: Habit = {
        ...data,
        id: `habit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      setHabits((prev) => {
        const next = [newHabit, ...prev];
        persistHabits(next);
        return next;
      });
      triggerHaptic('success');
    },
    [persistHabits, triggerHaptic]
  );

  const updateHabit = useCallback(
    (id: string, updates: Partial<Omit<Habit, 'id' | 'createdAt'>>) => {
      setHabits((prev) => {
        const next = prev.map((h) => (h.id === id ? { ...h, ...updates } : h));
        persistHabits(next);
        return next;
      });
      triggerHaptic('light');
    },
    [persistHabits, triggerHaptic]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      setHabits((prev) => {
        const next = prev.filter((h) => h.id !== id);
        persistHabits(next);
        return next;
      });
      setLogs((prev) => {
        const next = { ...prev };
        delete next[id];
        persistLogs(next);
        return next;
      });
      triggerHaptic('medium');
    },
    [persistHabits, persistLogs, triggerHaptic]
  );

  const toggleHabitOnDate = useCallback(
    (habitId: string, dateKey: string) => {
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return;
      const target = habit.type === 'counter' ? Math.max(1, habit.targetCount) : 1;

      setLogs((prev) => {
        const habitLog = { ...(prev[habitId] ?? {}) };
        const current = habitLog[dateKey] ?? 0;
        const willComplete = current < target;
        habitLog[dateKey] = willComplete ? target : 0;
        if (habitLog[dateKey] === 0) {
          delete habitLog[dateKey];
        }
        const next = { ...prev, [habitId]: habitLog };
        persistLogs(next);
        triggerHaptic(willComplete ? 'success' : 'light');
        return next;
      });
    },
    [habits, persistLogs, triggerHaptic]
  );

  const incrementHabitOnDate = useCallback(
    (habitId: string, dateKey: string, delta: number = 1) => {
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return;
      const target = Math.max(1, habit.targetCount);

      setLogs((prev) => {
        const habitLog = { ...(prev[habitId] ?? {}) };
        const current = habitLog[dateKey] ?? 0;
        const updated = Math.max(0, current + delta);
        if (updated === 0) {
          delete habitLog[dateKey];
        } else {
          habitLog[dateKey] = updated;
        }
        const next = { ...prev, [habitId]: habitLog };
        persistLogs(next);
        if (current < target && updated >= target) {
          triggerHaptic('success');
        } else {
          triggerHaptic('light');
        }
        return next;
      });
    },
    [habits, persistLogs, triggerHaptic]
  );

  const updateSettings = useCallback(
    (updates: Partial<AppSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...updates };
        persistSettings(next);
        return next;
      });
    },
    [persistSettings]
  );

  const loadSampleData = useCallback(() => {
    const sample = createSampleData();
    setHabits(sample.habits);
    setLogs(sample.logs);
    persistHabits(sample.habits);
    persistLogs(sample.logs);
    triggerHaptic('success');
  }, [persistHabits, persistLogs, triggerHaptic]);

  const clearAllData = useCallback(() => {
    setHabits([]);
    setLogs({});
    persistHabits([]);
    persistLogs({});
    triggerHaptic('medium');
  }, [persistHabits, persistLogs, triggerHaptic]);

  const colors = useMemo<ThemeColors>(() => {
    if (settings.theme === 'dark') return darkTheme;
    if (settings.theme === 'light') return lightTheme;
    return systemScheme === 'dark' ? darkTheme : lightTheme;
  }, [settings.theme, systemScheme]);

  const value = useMemo<HabitContextValue>(
    () => ({
      habits,
      logs,
      settings,
      colors,
      isLoading,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitOnDate,
      incrementHabitOnDate,
      updateSettings,
      loadSampleData,
      clearAllData,
      triggerHaptic,
    }),
    [
      habits,
      logs,
      settings,
      colors,
      isLoading,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitOnDate,
      incrementHabitOnDate,
      updateSettings,
      loadSampleData,
      clearAllData,
      triggerHaptic,
    ]
  );

  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>;
}

export function useHabits() {
  const ctx = useContext(HabitContext);
  if (!ctx) {
    throw new Error('useHabits must be used inside HabitProvider');
  }
  return ctx;
}
