import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

// Zero-dependency storage wrapper so Expo Snack runs out-of-the-box without extra packages
const memoryStore = {};
const safeStorage = {
  async getItem(key) {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        return globalThis.localStorage.getItem(key);
      }
    } catch {}
    return memoryStore[key] ?? null;
  },
  async setItem(key, value) {
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.setItem(key, value);
        return;
      }
    } catch {}
    memoryStore[key] = value;
  },
};

// ─── Theme & Constants ───────────────────────────────────────────────────────
const lightTheme = {
  background: '#F6F7FB',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF1F6',
  border: '#E2E8F0',
  borderSubtle: '#F1F5F9',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  accent: '#6366F1',
  accentSoft: '#EEF2FF',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  dangerSoft: '#FEF2F2',
  tabBar: '#FFFFFF',
  isDark: false,
};

const darkTheme = {
  background: '#0B1120',
  surface: '#131C31',
  surfaceMuted: '#1E293B',
  border: '#26334D',
  borderSubtle: '#1B253A',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#64748B',
  accent: '#818CF8',
  accentSoft: '#1E1B4B',
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  dangerSoft: '#450A0A',
  tabBar: '#111827',
  isDark: true,
};

const HABIT_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#F97316', '#EF4444'];
const HABIT_ICONS = [
  'water-outline', 'walk-outline', 'book-outline', 'barbell-outline',
  'leaf-outline', 'moon-outline', 'journal-outline', 'code-slash-outline',
  'musical-notes-outline', 'heart-outline', 'bicycle-outline', 'cafe-outline',
  'bulb-outline', 'brush-outline', 'nutrition-outline', 'sparkles-outline',
];
const TIME_OPTIONS = [
  { key: 'anytime', label: 'Anytime', icon: 'time-outline' },
  { key: 'morning', label: 'Morning', icon: 'sunny-outline' },
  { key: 'afternoon', label: 'Afternoon', icon: 'partly-sunny-outline' },
  { key: 'evening', label: 'Evening', icon: 'moon-outline' },
];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const DAY_LABELS = {
  0: { short: 'Sun', letter: 'S' },
  1: { short: 'Mon', letter: 'M' },
  2: { short: 'Tue', letter: 'T' },
  3: { short: 'Wed', letter: 'W' },
  4: { short: 'Thu', letter: 'T' },
  5: { short: 'Fri', letter: 'F' },
  6: { short: 'Sat', letter: 'S' },
};
const TEMPLATES = [
  { name: 'Drink Water', description: 'Stay hydrated throughout the day', icon: 'water-outline', color: '#06B6D4', type: 'counter', targetCount: 8, unit: 'glasses', timeOfDay: 'anytime' },
  { name: 'Morning Walk', description: 'Get sunlight and move outside', icon: 'walk-outline', color: '#10B981', type: 'boolean', targetCount: 1, timeOfDay: 'morning' },
  { name: 'Read 20 Pages', description: 'Read a book before bed', icon: 'book-outline', color: '#6366F1', type: 'counter', targetCount: 20, unit: 'pages', timeOfDay: 'evening' },
  { name: 'Meditate', description: '10 minutes of mindful breathing', icon: 'leaf-outline', color: '#8B5CF6', type: 'boolean', targetCount: 1, timeOfDay: 'morning' },
  { name: 'Workout', description: 'Strength or cardio session', icon: 'barbell-outline', color: '#F97316', type: 'boolean', targetCount: 1, timeOfDay: 'afternoon' },
  { name: 'Daily Journal', description: 'Write 3 things you are grateful for', icon: 'journal-outline', color: '#EC4899', type: 'boolean', targetCount: 1, timeOfDay: 'evening' },
];

// ─── Date & Stats Helpers ────────────────────────────────────────────────────
function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function parseDateKey(k) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}
function getTodayKey() { return toDateKey(new Date()); }
function addDays(k, delta) {
  const d = parseDateKey(k);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
}
function getDayOfWeek(k) { return parseDateKey(k).getDay(); }
function getLastNDays(n, end = getTodayKey()) {
  return Array.from({ length: n }, (_, i) => addDays(end, -(n - 1 - i)));
}
function getWeekDates(refKey, mondayStart) {
  const dow = getDayOfWeek(refKey);
  const diff = mondayStart ? (dow === 0 ? -6 : 1 - dow) : -dow;
  const start = addDays(refKey, diff);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}
function getMonthGrid(year, monthIndex, mondayStart) {
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0);
  const daysInMonth = new Date(year, monthIndex + 1, 0, 12, 0, 0).getDate();
  const fw = firstDay.getDay();
  const blanks = mondayStart ? (fw === 0 ? 6 : fw - 1) : fw;
  const cells = Array(blanks).fill(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(toDateKey(new Date(year, monthIndex, day, 12, 0, 0)));
  return cells;
}
function formatReadableDate(k) {
  const d = parseDateKey(k);
  const today = getTodayKey();
  const short = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (k === today) return `Today, ${short}`;
  if (k === addDays(today, -1)) return `Yesterday, ${short}`;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
function getGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
function formatMonthYear(y, m) {
  return new Date(y, m, 1, 12, 0, 0).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function isScheduled(h, k) { return h.frequencyDays.includes(getDayOfWeek(k)); }
function getCount(h, logs, k) { return logs[h.id]?.[k] ?? 0; }
function isCompleted(h, logs, k) {
  const target = h.type === 'counter' ? Math.max(1, h.targetCount) : 1;
  return getCount(h, logs, k) >= target;
}
function getCurrentStreak(h, logs) {
  let cursor = getTodayKey();
  let streak = 0;
  if (isScheduled(h, cursor) && !isCompleted(h, logs, cursor)) cursor = addDays(cursor, -1);
  for (let i = 0; i < 365; i++) {
    if (!isScheduled(h, cursor)) { cursor = addDays(cursor, -1); continue; }
    if (isCompleted(h, logs, cursor)) { streak++; cursor = addDays(cursor, -1); } else break;
  }
  return streak;
}
function getBestStreak(h, logs) {
  let best = 0, run = 0;
  for (const k of getLastNDays(365)) {
    if (!isScheduled(h, k)) continue;
    if (isCompleted(h, logs, k)) { run++; if (run > best) best = run; } else run = 0;
  }
  return best;
}
function getTotalCompletions(h, logs) {
  const target = h.type === 'counter' ? Math.max(1, h.targetCount) : 1;
  return Object.values(logs[h.id] || {}).filter((c) => c >= target).length;
}
function getCompletionRate(h, logs, daysCount = 30) {
  let sched = 0, done = 0;
  for (const k of getLastNDays(daysCount)) {
    if (isScheduled(h, k)) { sched++; if (isCompleted(h, logs, k)) done++; }
  }
  return sched === 0 ? 0 : Math.round((done / sched) * 100);
}
function getDaySummary(habits, logs, k) {
  const active = habits.filter((h) => isScheduled(h, k));
  const completed = active.filter((h) => isCompleted(h, logs, k)).length;
  return { completed, total: active.length, ratio: active.length ? completed / active.length : 0 };
}

function createSampleData() {
  const today = getTodayKey();
  const createdAt = new Date().toISOString();
  const habits = [
    { id: 'habit-water', name: 'Drink Water', description: 'Stay hydrated throughout the day', icon: 'water-outline', color: '#06B6D4', type: 'counter', targetCount: 8, unit: 'glasses', frequencyDays: ALL_DAYS, timeOfDay: 'anytime', createdAt },
    { id: 'habit-walk', name: 'Morning Walk', description: '20 minutes of fresh air and sunlight', icon: 'walk-outline', color: '#10B981', type: 'boolean', targetCount: 1, frequencyDays: ALL_DAYS, timeOfDay: 'morning', createdAt },
    { id: 'habit-read', name: 'Read a Book', description: 'Unwind with 20 pages before sleep', icon: 'book-outline', color: '#6366F1', type: 'counter', targetCount: 20, unit: 'pages', frequencyDays: ALL_DAYS, timeOfDay: 'evening', createdAt },
    { id: 'habit-workout', name: 'Strength Workout', description: 'Focused 45-min training session', icon: 'barbell-outline', color: '#F97316', type: 'boolean', targetCount: 1, frequencyDays: [1, 3, 5, 6], timeOfDay: 'afternoon', createdAt },
    { id: 'habit-meditate', name: 'Mindful Breathing', description: '10 minutes of calm focus', icon: 'leaf-outline', color: '#8B5CF6', type: 'boolean', targetCount: 1, frequencyDays: ALL_DAYS, timeOfDay: 'morning', createdAt },
  ];
  const logs = { 'habit-water': {}, 'habit-walk': {}, 'habit-read': {}, 'habit-workout': {}, 'habit-meditate': {} };
  for (let off = 1; off <= 21; off++) {
    const k = addDays(today, -off);
    logs['habit-water'][k] = off <= 6 || off % 3 !== 0 ? 8 : 5;
    if (off <= 4 || off % 4 !== 0) logs['habit-walk'][k] = 1;
    logs['habit-read'][k] = off <= 5 || off % 2 === 0 ? 20 : 10;
    if (off % 2 === 1 || off <= 3) logs['habit-workout'][k] = 1;
    if (off <= 7 || off % 3 === 1) logs['habit-meditate'][k] = 1;
  }
  logs['habit-water'][today] = 5;
  logs['habit-walk'][today] = 1;
  logs['habit-meditate'][today] = 1;
  return { habits, logs };
}

// ─── Context ─────────────────────────────────────────────────────────────────
const KEYS = { HABITS: '@stride_h1', LOGS: '@stride_l1', SETTINGS: '@stride_s1', INIT: '@stride_i1' };
const HabitContext = createContext(null);

function HabitProvider({ children }) {
  const systemScheme = useColorScheme();
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState({});
  const [settings, setSettings] = useState({ theme: 'system', hapticsEnabled: true, weekStartsOnMonday: true });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [init, rh, rl, rs] = await Promise.all([
          safeStorage.getItem(KEYS.INIT),
          safeStorage.getItem(KEYS.HABITS),
          safeStorage.getItem(KEYS.LOGS),
          safeStorage.getItem(KEYS.SETTINGS),
        ]);
        if (rs) setSettings((prev) => ({ ...prev, ...JSON.parse(rs) }));
        if (!init) {
          const sample = createSampleData();
          setHabits(sample.habits);
          setLogs(sample.logs);
          await Promise.all([
            safeStorage.setItem(KEYS.HABITS, JSON.stringify(sample.habits)),
            safeStorage.setItem(KEYS.LOGS, JSON.stringify(sample.logs)),
            safeStorage.setItem(KEYS.INIT, '1'),
          ]);
        } else {
          setHabits(rh ? JSON.parse(rh) : []);
          setLogs(rl ? JSON.parse(rl) : {});
        }
      } catch {
        const sample = createSampleData();
        setHabits(sample.habits);
        setLogs(sample.logs);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const triggerHaptic = useCallback((kind = 'light') => {
    if (!settings.hapticsEnabled) return;
    if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else if (kind === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [settings.hapticsEnabled]);

  const saveH = (next) => safeStorage.setItem(KEYS.HABITS, JSON.stringify(next)).catch(() => {});
  const saveL = (next) => safeStorage.setItem(KEYS.LOGS, JSON.stringify(next)).catch(() => {});
  const saveS = (next) => safeStorage.setItem(KEYS.SETTINGS, JSON.stringify(next)).catch(() => {});

  const addHabit = (data) => {
    const item = { ...data, id: `h-${Date.now()}`, createdAt: new Date().toISOString() };
    setHabits((prev) => { const next = [item, ...prev]; saveH(next); return next; });
    triggerHaptic('success');
  };
  const updateHabit = (id, updates) => {
    setHabits((prev) => { const next = prev.map((h) => (h.id === id ? { ...h, ...updates } : h)); saveH(next); return next; });
    triggerHaptic('light');
  };
  const deleteHabit = (id) => {
    setHabits((prev) => { const next = prev.filter((h) => h.id !== id); saveH(next); return next; });
    setLogs((prev) => { const next = { ...prev }; delete next[id]; saveL(next); return next; });
    triggerHaptic('medium');
  };
  const toggleHabitOnDate = (id, dateKey) => {
    const h = habits.find((x) => x.id === id);
    if (!h) return;
    const target = h.type === 'counter' ? Math.max(1, h.targetCount) : 1;
    setLogs((prev) => {
      const hLog = { ...(prev[id] || {}) };
      const willComplete = (hLog[dateKey] || 0) < target;
      if (willComplete) hLog[dateKey] = target; else delete hLog[dateKey];
      const next = { ...prev, [id]: hLog };
      saveL(next);
      triggerHaptic(willComplete ? 'success' : 'light');
      return next;
    });
  };
  const incrementHabitOnDate = (id, dateKey, delta = 1) => {
    const h = habits.find((x) => x.id === id);
    if (!h) return;
    const target = Math.max(1, h.targetCount);
    setLogs((prev) => {
      const hLog = { ...(prev[id] || {}) };
      const cur = hLog[dateKey] || 0;
      const updated = Math.max(0, cur + delta);
      if (updated === 0) delete hLog[dateKey]; else hLog[dateKey] = updated;
      const next = { ...prev, [id]: hLog };
      saveL(next);
      triggerHaptic(cur < target && updated >= target ? 'success' : 'light');
      return next;
    });
  };
  const updateSettings = (updates) => {
    setSettings((prev) => { const next = { ...prev, ...updates }; saveS(next); return next; });
  };
  const loadSampleData = () => {
    const s = createSampleData();
    setHabits(s.habits); setLogs(s.logs); saveH(s.habits); saveL(s.logs); triggerHaptic('success');
  };
  const clearAllData = () => {
    setHabits([]); setLogs({}); saveH([]); saveL({}); triggerHaptic('medium');
  };

  const colors = useMemo(() => {
    if (settings.theme === 'dark') return darkTheme;
    if (settings.theme === 'light') return lightTheme;
    return systemScheme === 'dark' ? darkTheme : lightTheme;
  }, [settings.theme, systemScheme]);

  return (
    <HabitContext.Provider value={{
      habits, logs, settings, colors, isLoading,
      addHabit, updateHabit, deleteHabit, toggleHabitOnDate, incrementHabitOnDate,
      updateSettings, loadSampleData, clearAllData, triggerHaptic,
    }}>
      {children}
    </HabitContext.Provider>
  );
}
const useHabits = () => useContext(HabitContext);

// ─── Components ──────────────────────────────────────────────────────────────
function ProgressBadge({ ratio, color, trackColor, textColor, mutedColor }) {
  const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
  return (
    <View style={[styles.ringOuter, { borderColor: pct === 100 ? color : trackColor, backgroundColor: `${color}14` }]}>
      <Text style={[styles.ringPct, { color: textColor }]}>{pct}%</Text>
      <Text style={[styles.ringSub, { color: mutedColor }]}>DONE</Text>
    </View>
  );
}

function HabitCard({ habit, dateKey, onPressCard }) {
  const { logs, colors, toggleHabitOnDate, incrementHabitOnDate } = useHabits();
  const scale = useRef(new Animated.Value(1)).current;
  const count = getCount(habit, logs, dateKey);
  const done = isCompleted(habit, logs, dateKey);
  const streak = getCurrentStreak(habit, logs);
  const last7 = getLastNDays(7, dateKey);
  const pct = habit.type === 'counter' ? Math.min(100, Math.round((count / Math.max(1, habit.targetCount)) * 100)) : done ? 100 : 0;

  const pulse = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 75, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 180, useNativeDriver: true }),
    ]).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={() => onPressCard(habit)}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: done ? `${habit.color}55` : colors.borderSubtle }]}
      >
        {habit.type === 'counter' && (
          <View style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
            <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: habit.color }]} />
          </View>
        )}
        <View style={styles.cardRow}>
          <View style={[styles.iconBox, { backgroundColor: done ? habit.color : `${habit.color}1C` }]}>
            <Ionicons name={habit.icon} size={22} color={done ? '#FFFFFF' : habit.color} />
          </View>
          <View style={styles.cardInfo}>
            <View style={styles.titleRow}>
              <Text numberOfLines={1} style={[styles.cardTitle, { color: colors.textPrimary, textDecorationLine: done ? 'line-through' : 'none', opacity: done ? 0.7 : 1 }]}>
                {habit.name}
              </Text>
              {streak > 0 && (
                <View style={[styles.streakPill, { backgroundColor: `${colors.warning}1E` }]}>
                  <Ionicons name="flame" size={12} color={colors.warning} />
                  <Text style={[styles.streakTxt, { color: colors.warning }]}>{streak}d</Text>
                </View>
              )}
            </View>
            <Text numberOfLines={1} style={[styles.cardSub, { color: colors.textSecondary }]}>
              {habit.type === 'counter' ? `${count} / ${habit.targetCount} ${habit.unit || 'times'}` : habit.description || 'Daily check-in'}
            </Text>
            <View style={styles.dotsRow}>
              {last7.map((d) => {
                const dDone = isCompleted(habit, logs, d);
                const dSched = isScheduled(habit, d);
                return (
                  <View
                    key={d}
                    style={[styles.miniDot, {
                      backgroundColor: dDone ? habit.color : dSched ? colors.surfaceMuted : 'transparent',
                      borderColor: !dDone && !dSched ? colors.border : 'transparent',
                      borderWidth: !dDone && !dSched ? 1 : 0,
                    }]}
                  />
                );
              })}
            </View>
          </View>

          {habit.type === 'counter' ? (
            <View style={styles.counterRow}>
              <Pressable onPress={() => { pulse(); incrementHabitOnDate(habit.id, dateKey, -1); }} disabled={count <= 0} hitSlop={8} style={[styles.stepBtn, { backgroundColor: colors.surfaceMuted, opacity: count <= 0 ? 0.35 : 1 }]}>
                <Ionicons name="remove" size={16} color={colors.textPrimary} />
              </Pressable>
              <Pressable onPress={() => { pulse(); incrementHabitOnDate(habit.id, dateKey, 1); }} hitSlop={8} style={[styles.stepBtn, { backgroundColor: done ? habit.color : `${habit.color}22` }]}>
                <Ionicons name={done ? 'checkmark' : 'add'} size={18} color={done ? '#FFFFFF' : habit.color} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => { pulse(); toggleHabitOnDate(habit.id, dateKey); }}
              hitSlop={10}
              style={[styles.checkBtn, { backgroundColor: done ? habit.color : 'transparent', borderColor: done ? habit.color : colors.border }]}
            >
              {done && <Ionicons name="checkmark" size={20} color="#FFFFFF" />}
            </Pressable>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Screens ─────────────────────────────────────────────────────────────────
function TodayScreen({ onSelectHabit, onPressAdd }) {
  const { habits, logs, settings, colors, triggerHaptic } = useHabits();
  const [selectedDate, setSelectedDate] = useState(getTodayKey());
  const [timeFilter, setTimeFilter] = useState('all');
  const todayKey = getTodayKey();
  const weekDates = getWeekDates(selectedDate, settings.weekStartsOnMonday);
  const summary = getDaySummary(habits, logs, selectedDate);
  const topStreak = habits.reduce((m, h) => Math.max(m, getCurrentStreak(h, logs)), 0);

  const list = habits
    .filter((h) => isScheduled(h, selectedDate) && (timeFilter === 'all' || h.timeOfDay === timeFilter))
    .sort((a, b) => (isCompleted(a, logs, selectedDate) ? 1 : 0) - (isCompleted(b, logs, selectedDate) ? 1 : 0));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.screenPad} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>{getGreeting()}</Text>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>{formatReadableDate(selectedDate)}</Text>
        </View>
        {selectedDate !== todayKey && (
          <Pressable onPress={() => { triggerHaptic('light'); setSelectedDate(todayKey); }} style={[styles.jumpBtn, { backgroundColor: colors.accentSoft, borderColor: colors.accent }]}>
            <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 13 }}>Today</Text>
          </Pressable>
        )}
      </View>

      {/* 7-Day Strip */}
      <View style={styles.weekRow}>
        {weekDates.map((k) => {
          const sel = k === selectedDate;
          const isToday = k === todayKey;
          const s = getDaySummary(habits, logs, k);
          const perfect = s.total > 0 && s.completed === s.total;
          return (
            <Pressable
              key={k}
              onPress={() => { triggerHaptic('light'); setSelectedDate(k); }}
              style={[styles.dayPill, { backgroundColor: sel ? colors.accent : colors.surface, borderColor: sel || isToday ? colors.accent : colors.borderSubtle }]}
            >
              <Text style={{ fontSize: 11, fontWeight: '600', color: sel ? '#FFFFFF' : colors.textMuted }}>{DAY_LABELS[getDayOfWeek(k)].short}</Text>
              <Text style={{ fontSize: 15, fontWeight: '700', marginTop: 3, color: sel ? '#FFFFFF' : colors.textPrimary }}>{parseDateKey(k).getDate()}</Text>
              <View style={[styles.dayDot, { backgroundColor: perfect ? (sel ? '#FFFFFF' : colors.success) : s.completed > 0 ? (sel ? 'rgba(255,255,255,0.65)' : colors.accent) : 'transparent' }]} />
            </Pressable>
          );
        })}
      </View>

      {/* Progress Hero */}
      <View style={[styles.heroCard, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
        <ProgressBadge ratio={summary.ratio} color={summary.ratio >= 1 && summary.total > 0 ? colors.success : colors.accent} trackColor={colors.surfaceMuted} textColor={colors.textPrimary} mutedColor={colors.textMuted} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ fontSize: 17, fontWeight: '700', color: colors.textPrimary }}>{summary.completed} of {summary.total} completed</Text>
          <Text style={{ fontSize: 13, color: colors.textSecondary }}>
            {summary.total === 0 ? 'No habits scheduled' : summary.completed === summary.total ? 'All habits completed! Amazing work.' : `${summary.total - summary.completed} left to hit 100%`}
          </Text>
          <View style={[styles.streakPill, { alignSelf: 'flex-start', marginTop: 4, backgroundColor: `${colors.warning}1A`, paddingHorizontal: 10, paddingVertical: 4 }]}>
            <Ionicons name="flame" size={14} color={colors.warning} />
            <Text style={{ color: colors.warning, fontWeight: '700', fontSize: 12 }}>Best active: {topStreak}d</Text>
          </View>
        </View>
      </View>

      {/* Filter Pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
        {[{ key: 'all', label: 'All', icon: 'apps-outline' }, ...TIME_OPTIONS].map((opt) => {
          const active = timeFilter === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => { triggerHaptic('light'); setTimeFilter(opt.key); }}
              style={[styles.filterPill, { backgroundColor: active ? colors.accent : colors.surface, borderColor: active ? colors.accent : colors.borderSubtle }]}
            >
              <Ionicons name={opt.icon} size={14} color={active ? '#FFFFFF' : colors.textSecondary} />
              <Text style={{ fontSize: 13, fontWeight: '600', color: active ? '#FFFFFF' : colors.textSecondary }}>{opt.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {list.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
          <Ionicons name="sparkles-outline" size={28} color={colors.accent} />
          <Text style={{ fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginTop: 10 }}>No habits here yet</Text>
          <Pressable onPress={onPressAdd} style={[styles.primaryPill, { backgroundColor: colors.accent, marginTop: 14 }]}>
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Add Habit</Text>
          </Pressable>
        </View>
      ) : (
        list.map((h) => <HabitCard key={h.id} habit={h} dateKey={selectedDate} onPressCard={onSelectHabit} />)
      )}
    </ScrollView>
  );
}

function StatsScreen({ onSelectHabit }) {
  const { habits, logs, colors } = useHabits();
  const last7 = getLastNDays(7);
  const last70 = getLastNDays(70);
  const weeks = [];
  for (let i = 0; i < last70.length; i += 7) weeks.push(last70.slice(i, i + 7));

  let sched30 = 0, done30 = 0;
  for (const k of getLastNDays(30)) { const s = getDaySummary(habits, logs, k); sched30 += s.total; done30 += s.completed; }
  const rate30 = sched30 ? Math.round((done30 / sched30) * 100) : 0;
  const totalDone = habits.reduce((a, h) => a + getTotalCompletions(h, logs), 0);
  const bestStreak = habits.reduce((m, h) => Math.max(m, getBestStreak(h, logs)), 0);
  const activeStreaks = habits.filter((h) => getCurrentStreak(h, logs) > 0).length;

  const heatColor = (r) => r <= 0 ? colors.surfaceMuted : r < 0.35 ? `${colors.accent}44` : r < 0.7 ? `${colors.accent}88` : r < 1 ? `${colors.accent}CC` : colors.accent;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.screenPad} showsVerticalScrollIndicator={false}>
      <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>Insights & Progress</Text>
      <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 16 }}>Track your momentum across every habit</Text>

      <View style={styles.kpiGrid}>
        {[
          { label: '30-Day Rate', val: `${rate30}%`, icon: 'trending-up-outline', color: colors.accent },
          { label: 'Best Streak', val: `${bestStreak}d`, icon: 'flame-outline', color: colors.warning },
          { label: 'Total Done', val: `${totalDone}`, icon: 'checkmark-done-outline', color: colors.success },
          { label: 'Active Streaks', val: `${activeStreaks}`, icon: 'flash-outline', color: '#EC4899' },
        ].map((k) => (
          <View key={k.label} style={[styles.kpiCard, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
            <View style={[styles.kpiIcon, { backgroundColor: `${k.color}1C` }]}>
              <Ionicons name={k.icon} size={18} color={k.color} />
            </View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.textPrimary }}>{k.val}</Text>
            <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textMuted }}>{k.label}</Text>
          </View>
        ))}
      </View>

      {/* 7-Day Bar Chart */}
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Last 7 Days</Text>
        <View style={styles.barRow}>
          {last7.map((k) => {
            const pct = Math.round(getDaySummary(habits, logs, k).ratio * 100);
            return (
              <View key={k} style={styles.barCol}>
                <Text style={{ fontSize: 10, fontWeight: '600', color: colors.textMuted }}>{pct}%</Text>
                <View style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}>
                  <View style={[styles.barFill, { height: `${Math.max(pct, 5)}%`, backgroundColor: pct === 100 ? colors.success : colors.accent }]} />
                </View>
                <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textSecondary }}>{DAY_LABELS[getDayOfWeek(k)].short}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* 10-Week Heatmap */}
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>10-Week Consistency</Text>
        <View style={{ flexDirection: 'row', gap: 5 }}>
          {weeks.map((w, i) => (
            <View key={i} style={{ flex: 1, gap: 5 }}>
              {w.map((k) => <View key={k} style={{ aspectRatio: 1, borderRadius: 4, backgroundColor: heatColor(getDaySummary(habits, logs, k).ratio) }} />)}
            </View>
          ))}
        </View>
      </View>

      {/* Breakdown */}
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
        <Text style={[styles.panelTitle, { color: colors.textPrimary }]}>Habit Breakdown (30d)</Text>
        {habits.map((h) => {
          const rate = getCompletionRate(h, logs, 30);
          return (
            <Pressable key={h.id} onPress={() => onSelectHabit(h)} style={[styles.breakRow, { borderBottomColor: colors.borderSubtle }]}>
              <View style={[styles.kpiIcon, { backgroundColor: `${h.color}1C`, marginBottom: 0 }]}>
                <Ionicons name={h.icon} size={18} color={h.color} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontWeight: '700', color: colors.textPrimary }}>{h.name}</Text>
                  <Text style={{ fontWeight: '800', color: h.color }}>{rate}%</Text>
                </View>
                <View style={{ height: 6, borderRadius: 99, backgroundColor: colors.surfaceMuted, overflow: 'hidden' }}>
                  <View style={{ height: '100%', width: `${rate}%`, backgroundColor: h.color, borderRadius: 99 }} />
                </View>
                <Text style={{ fontSize: 12, color: colors.textMuted }}>Current: {getCurrentStreak(h, logs)}d • Best: {getBestStreak(h, logs)}d</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

function SettingsScreen() {
  const { habits, logs, settings, colors, updateSettings, loadSampleData, clearAllData, triggerHaptic } = useHabits();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.screenPad} showsVerticalScrollIndicator={false}>
      <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>Settings</Text>
      <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 20 }}>Appearance, haptics, and local data</Text>

      <Text style={[styles.sectionLbl, { color: colors.textMuted }]}>APPEARANCE</Text>
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.borderSubtle, padding: 8, flexDirection: 'row', gap: 8 }]}>
        {[{ k: 'system', l: 'System' }, { k: 'light', l: 'Light' }, { k: 'dark', l: 'Dark' }].map((t) => {
          const active = settings.theme === t.k;
          return (
            <Pressable key={t.k} onPress={() => { triggerHaptic('light'); updateSettings({ theme: t.k }); }} style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center', backgroundColor: active ? colors.accent : colors.surfaceMuted }}>
              <Text style={{ fontWeight: '700', color: active ? '#FFFFFF' : colors.textSecondary }}>{t.l}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.sectionLbl, { color: colors.textMuted }]}>PREFERENCES</Text>
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.borderSubtle, padding: 0 }]}>
        <View style={[styles.settingRow, { borderBottomColor: colors.borderSubtle, borderBottomWidth: 1 }]}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>Haptic Feedback</Text>
          <Switch value={settings.hapticsEnabled} onValueChange={(v) => updateSettings({ hapticsEnabled: v })} trackColor={{ false: colors.surfaceMuted, true: colors.accent }} />
        </View>
        <View style={styles.settingRow}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>Week Starts on Monday</Text>
          <Switch value={settings.weekStartsOnMonday} onValueChange={(v) => updateSettings({ weekStartsOnMonday: v })} trackColor={{ false: colors.surfaceMuted, true: colors.accent }} />
        </View>
      </View>

      <Text style={[styles.sectionLbl, { color: colors.textMuted }]}>DATA</Text>
      <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.borderSubtle, padding: 0 }]}>
        <Pressable onPress={() => Share.share({ message: JSON.stringify({ habits, logs }, null, 2) })} style={[styles.settingRow, { borderBottomColor: colors.borderSubtle, borderBottomWidth: 1 }]}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.accent }}>Export JSON Backup</Text>
          <Ionicons name="share-outline" size={18} color={colors.accent} />
        </Pressable>
        <Pressable onPress={() => Alert.alert('Load Demo Data?', 'Replaces current habits with 5 sample habits.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Load', onPress: loadSampleData }])} style={[styles.settingRow, { borderBottomColor: colors.borderSubtle, borderBottomWidth: 1 }]}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.success }}>Load Demo Data</Text>
          <Ionicons name="sparkles-outline" size={18} color={colors.success} />
        </Pressable>
        <Pressable onPress={() => Alert.alert('Reset All Data?', 'Deletes all habits and logs.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: clearAllData }])} style={styles.settingRow}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.danger }}>Reset All Data</Text>
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

// ─── Modals ──────────────────────────────────────────────────────────────────
function HabitFormModal({ visible, editingHabit, onClose }) {
  const { colors, addHabit, updateHabit, triggerHaptic } = useHabits();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState(HABIT_ICONS[0]);
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [type, setType] = useState('boolean');
  const [targetCount, setTargetCount] = useState('8');
  const [unit, setUnit] = useState('glasses');
  const [frequencyDays, setFrequencyDays] = useState(ALL_DAYS);
  const [timeOfDay, setTimeOfDay] = useState('anytime');

  useEffect(() => {
    if (!visible) return;
    if (editingHabit) {
      setName(editingHabit.name); setDescription(editingHabit.description || '');
      setIcon(editingHabit.icon); setColor(editingHabit.color); setType(editingHabit.type);
      setTargetCount(String(editingHabit.targetCount || 1)); setUnit(editingHabit.unit || 'times');
      setFrequencyDays(editingHabit.frequencyDays); setTimeOfDay(editingHabit.timeOfDay);
    } else {
      setName(''); setDescription(''); setIcon(HABIT_ICONS[0]); setColor(HABIT_COLORS[0]);
      setType('boolean'); setTargetCount('8'); setUnit('glasses'); setFrequencyDays(ALL_DAYS); setTimeOfDay('anytime');
    }
  }, [visible, editingHabit]);

  const handleSave = () => {
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      icon, color, type,
      targetCount: type === 'counter' ? Math.max(1, parseInt(targetCount, 10) || 1) : 1,
      unit: type === 'counter' ? unit.trim() || 'times' : undefined,
      frequencyDays, timeOfDay,
    };
    if (editingHabit) updateHabit(editingHabit.id, payload); else addHabit(payload);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.modalHeader, { backgroundColor: colors.surface, borderBottomColor: colors.borderSubtle }]}>
            <Pressable onPress={onClose}><Text style={{ fontSize: 16, color: colors.textSecondary }}>Cancel</Text></Pressable>
            <Text style={{ fontSize: 17, fontWeight: '700', color: colors.textPrimary }}>{editingHabit ? 'Edit Habit' : 'New Habit'}</Text>
            <Pressable onPress={handleSave} disabled={!name.trim()}><Text style={{ fontSize: 16, fontWeight: '700', color: name.trim() ? colors.accent : colors.textMuted }}>Save</Text></Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
            {!editingHabit && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 18 }}>
                {TEMPLATES.map((t) => (
                  <Pressable key={t.name} onPress={() => { triggerHaptic('light'); setName(t.name); setDescription(t.description); setIcon(t.icon); setColor(t.color); setType(t.type); setTargetCount(String(t.targetCount)); setUnit(t.unit || 'times'); setTimeOfDay(t.timeOfDay); }} style={[styles.filterPill, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
                    <Ionicons name={t.icon} size={15} color={t.color} />
                    <Text style={{ fontSize: 13, fontWeight: '600', color: colors.textPrimary }}>{t.name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}

            <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.borderSubtle, padding: 0 }]}>
              <TextInput value={name} onChangeText={setName} placeholder="Habit name (e.g., Drink Water)" placeholderTextColor={colors.textMuted} style={[styles.input, { color: colors.textPrimary, borderBottomWidth: 1, borderBottomColor: colors.borderSubtle }]} />
              <TextInput value={description} onChangeText={setDescription} placeholder="Short note or cue (optional)" placeholderTextColor={colors.textMuted} style={[styles.input, { color: colors.textPrimary }]} />
            </View>

            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
              {[{ k: 'boolean', l: 'Simple Check-in' }, { k: 'counter', l: 'Target Count' }].map((item) => (
                <Pressable key={item.k} onPress={() => setType(item.k)} style={{ flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', backgroundColor: type === item.k ? colors.accent : colors.surface, borderWidth: 1, borderColor: type === item.k ? colors.accent : colors.borderSubtle }}>
                  <Text style={{ fontWeight: '700', color: type === item.k ? '#FFFFFF' : colors.textSecondary }}>{item.l}</Text>
                </Pressable>
              ))}
            </View>

            {type === 'counter' && (
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                <TextInput value={targetCount} onChangeText={(t) => setTargetCount(t.replace(/[^0-9]/g, ''))} keyboardType="number-pad" placeholder="Target" placeholderTextColor={colors.textMuted} style={[styles.input, { flex: 1, backgroundColor: colors.surface, borderRadius: 12, color: colors.textPrimary }]} />
                <TextInput value={unit} onChangeText={setUnit} placeholder="Unit (glasses)" placeholderTextColor={colors.textMuted} style={[styles.input, { flex: 1, backgroundColor: colors.surface, borderRadius: 12, color: colors.textPrimary }]} />
              </View>
            )}

            <Text style={[styles.sectionLbl, { color: colors.textMuted }]}>SCHEDULE</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 }}>
              {ALL_DAYS.map((d) => {
                const on = frequencyDays.includes(d);
                return (
                  <Pressable key={d} onPress={() => setFrequencyDays((p) => p.includes(d) ? (p.length > 1 ? p.filter((x) => x !== d) : p) : [...p, d].sort())} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? color : colors.surface, borderWidth: 1, borderColor: on ? color : colors.borderSubtle }}>
                    <Text style={{ fontWeight: '700', color: on ? '#FFFFFF' : colors.textSecondary }}>{DAY_LABELS[d].letter}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.sectionLbl, { color: colors.textMuted }]}>COLOR</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 }}>
              {HABIT_COLORS.map((c) => (
                <Pressable key={c} onPress={() => setColor(c)} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c, alignItems: 'center', justifyContent: 'center' }}>
                  {color === c && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                </Pressable>
              ))}
            </View>

            <Text style={[styles.sectionLbl, { color: colors.textMuted }]}>ICON</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {HABIT_ICONS.map((g) => (
                <Pressable key={g} onPress={() => setIcon(g)} style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: icon === g ? `${color}22` : colors.surface, borderWidth: 1.5, borderColor: icon === g ? color : colors.borderSubtle }}>
                  <Ionicons name={g} size={20} color={icon === g ? color : colors.textSecondary} />
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

function HabitDetailModal({ habit, onClose, onEdit }) {
  const { logs, settings, colors, toggleHabitOnDate, deleteHabit } = useHabits();
  const now = new Date();
  const [y, setY] = useState(now.getFullYear());
  const [m, setM] = useState(now.getMonth());
  if (!habit) return null;

  const cells = getMonthGrid(y, m, settings.weekStartsOnMonday);
  const headers = settings.weekStartsOnMonday ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
  const todayKey = getTodayKey();
  const shift = (delta) => { const d = new Date(y, m + delta, 1, 12, 0, 0); setY(d.getFullYear()); setM(d.getMonth()); };

  return (
    <Modal visible={Boolean(habit)} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={[styles.modalHeader, { backgroundColor: colors.surface, borderBottomColor: colors.borderSubtle }]}>
          <Pressable onPress={onClose}><Ionicons name="close" size={24} color={colors.textSecondary} /></Pressable>
          <Text numberOfLines={1} style={{ fontSize: 17, fontWeight: '700', color: colors.textPrimary }}>{habit.name}</Text>
          <Pressable onPress={() => { onClose(); onEdit(habit); }}><Text style={{ fontSize: 16, fontWeight: '700', color: colors.accent }}>Edit</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {[
              ['Current', `${getCurrentStreak(habit, logs)}d`],
              ['Best', `${getBestStreak(habit, logs)}d`],
              ['Total', `${getTotalCompletions(habit, logs)}`],
              ['30d', `${getCompletionRate(habit, logs, 30)}%`],
            ].map(([l, v]) => (
              <View key={l} style={{ flex: 1, paddingVertical: 12, borderRadius: 14, alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderSubtle }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: habit.color }}>{v}</Text>
                <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textMuted }}>{l}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.borderSubtle }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Pressable onPress={() => shift(-1)} hitSlop={10}><Ionicons name="chevron-back" size={20} color={colors.textPrimary} /></Pressable>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary }}>{formatMonthYear(y, m)}</Text>
              <Pressable onPress={() => shift(1)} hitSlop={10}><Ionicons name="chevron-forward" size={20} color={colors.textPrimary} /></Pressable>
            </View>
            <View style={{ flexDirection: 'row', marginBottom: 8 }}>
              {headers.map((d) => <Text key={d} style={{ flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700', color: colors.textMuted }}>{DAY_LABELS[d].short}</Text>)}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {cells.map((k, idx) => {
                if (!k) return <View key={`e-${idx}`} style={styles.calCell} />;
                const done = isCompleted(habit, logs, k);
                const fut = k > todayKey;
                return (
                  <Pressable key={k} disabled={fut} onPress={() => toggleHabitOnDate(habit.id, k)} style={[styles.calCell, { backgroundColor: done ? habit.color : colors.surfaceMuted, borderColor: k === todayKey ? colors.textPrimary : 'transparent', borderWidth: k === todayKey ? 1.5 : 0, opacity: fut ? 0.35 : 1 }]}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: done ? '#FFFFFF' : colors.textPrimary }}>{parseDateKey(k).getDate()}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            onPress={() => Alert.alert(`Delete "${habit.name}"?`, 'Removes this habit and its history.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => { deleteHabit(habit.id); onClose(); } }])}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 14, backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: `${colors.danger}44` }}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 15 }}>Delete Habit</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
function MainApp() {
  const { colors, isLoading, triggerHaptic } = useHabits();
  const [tab, setTab] = useState('today');
  const [formVisible, setFormVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [detailHabit, setDetailHabit] = useState(null);

  if (isLoading) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.accent} /></View>;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }}>
      <StatusBar barStyle={colors.isDark ? 'light-content' : 'dark-content'} />
      <View style={{ flex: 1 }}>
        {tab === 'today' && <TodayScreen onSelectHabit={setDetailHabit} onPressAdd={() => { setEditingHabit(null); setFormVisible(true); }} />}
        {tab === 'stats' && <StatsScreen onSelectHabit={setDetailHabit} />}
        {tab === 'settings' && <SettingsScreen />}
      </View>

      <View style={[styles.tabBar, { backgroundColor: colors.tabBar, borderTopColor: colors.borderSubtle }]}>
        {[
          { k: 'today', l: 'Today', i: 'checkbox-outline', a: 'checkbox' },
          { k: 'stats', l: 'Stats', i: 'bar-chart-outline', a: 'bar-chart' },
          { k: 'settings', l: 'Settings', i: 'settings-outline', a: 'settings' },
        ].map((t) => (
          <Pressable key={t.k} onPress={() => { triggerHaptic('light'); setTab(t.k); }} style={styles.tabBtn}>
            <Ionicons name={tab === t.k ? t.a : t.i} size={22} color={tab === t.k ? colors.accent : colors.textMuted} />
            <Text style={{ fontSize: 11, fontWeight: '600', color: tab === t.k ? colors.accent : colors.textMuted }}>{t.l}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => { triggerHaptic('medium'); setEditingHabit(null); setFormVisible(true); }} style={[styles.primaryPill, { backgroundColor: colors.accent, marginLeft: 8 }]}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>New</Text>
        </Pressable>
      </View>

      <HabitFormModal visible={formVisible} editingHabit={editingHabit} onClose={() => { setFormVisible(false); setEditingHabit(null); }} />
      <HabitDetailModal habit={detailHabit} onClose={() => setDetailHabit(null)} onEdit={(h) => { setEditingHabit(h); setFormVisible(true); }} />
    </SafeAreaView>
  );
}

export default function App() {
  return <HabitProvider><MainApp /></HabitProvider>;
}

const styles = StyleSheet.create({
  screenPad: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  greeting: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
  pageTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  jumpBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99, borderWidth: 1 },
  weekRow: { flexDirection: 'row', gap: 5, marginBottom: 14 },
  dayPill: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 14, borderWidth: 1.5 },
  dayDot: { width: 5, height: 5, borderRadius: 2.5, marginTop: 4 },
  heroCard: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: 20, borderWidth: 1, marginBottom: 14 },
  ringOuter: { width: 78, height: 78, borderRadius: 39, borderWidth: 6, alignItems: 'center', justifyContent: 'center' },
  ringPct: { fontSize: 18, fontWeight: '800' },
  ringSub: { fontSize: 9, fontWeight: '700' },
  filterPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 99, borderWidth: 1 },
  card: { borderRadius: 18, padding: 14, marginBottom: 12, borderWidth: 1.5, overflow: 'hidden' },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', flexShrink: 1 },
  cardSub: { fontSize: 13 },
  streakPill: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 99 },
  streakTxt: { fontSize: 11, fontWeight: '700' },
  dotsRow: { flexDirection: 'row', gap: 5, marginTop: 4 },
  miniDot: { width: 7, height: 7, borderRadius: 3.5 },
  checkBtn: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  counterRow: { flexDirection: 'row', gap: 8 },
  stepBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  progressTrack: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 3.5 },
  progressFill: { height: '100%' },
  emptyCard: { alignItems: 'center', padding: 28, borderRadius: 20, borderWidth: 1 },
  primaryPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 99 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  kpiCard: { width: '48%', flexGrow: 1, borderRadius: 18, padding: 14, borderWidth: 1 },
  kpiIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  panel: { borderRadius: 18, padding: 16, borderWidth: 1, marginBottom: 14, overflow: 'hidden' },
  panelTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  barRow: { flexDirection: 'row', height: 136, alignItems: 'flex-end', gap: 8 },
  barCol: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end', gap: 5 },
  barTrack: { width: '70%', flex: 1, borderRadius: 99, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { width: '100%', borderRadius: 99 },
  breakRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1 },
  sectionLbl: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1 },
  input: { paddingHorizontal: 14, paddingVertical: 13, fontSize: 15 },
  calCell: { width: '13.2%', marginHorizontal: '0.5%', marginBottom: 6, aspectRatio: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tabBar: { flexDirection: 'row', alignItems: 'center', paddingTop: 8, paddingBottom: 10, paddingHorizontal: 12, borderTopWidth: 1 },
  tabBtn: { flex: 1, alignItems: 'center', gap: 2 },
});
