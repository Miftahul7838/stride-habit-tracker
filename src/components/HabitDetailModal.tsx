import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { DayOfWeek, Habit } from '../types/habit';
import { useHabits } from '../context/HabitContext';
import { DAY_LABELS } from '../constants/options';
import { radius, spacing } from '../constants/theme';
import {
  formatMonthYear,
  getMonthGrid,
  getTodayKey,
  parseDateKey,
} from '../utils/date';
import {
  getHabitBestStreak,
  getHabitCompletionRate,
  getHabitCurrentStreak,
  getHabitTotalCompletions,
  isHabitCompletedOn,
} from '../utils/stats';

interface HabitDetailModalProps {
  habit: Habit | null;
  onClose: () => void;
  onEdit: (habit: Habit) => void;
}

export function HabitDetailModal({
  habit,
  onClose,
  onEdit,
}: HabitDetailModalProps) {
  const { logs, settings, colors, toggleHabitOnDate, deleteHabit, triggerHaptic } =
    useHabits();

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const todayKey = getTodayKey();

  const monthCells = useMemo(
    () => getMonthGrid(viewYear, viewMonth, settings.weekStartsOnMonday),
    [viewYear, viewMonth, settings.weekStartsOnMonday]
  );

  const weekdayHeaders: DayOfWeek[] = settings.weekStartsOnMonday
    ? [1, 2, 3, 4, 5, 6, 0]
    : [0, 1, 2, 3, 4, 5, 6];

  if (!habit) return null;

  const currentStreak = getHabitCurrentStreak(habit, logs);
  const bestStreak = getHabitBestStreak(habit, logs);
  const totalDone = getHabitTotalCompletions(habit, logs);
  const rate30 = getHabitCompletionRate(habit, logs, 30);

  const shiftMonth = (delta: number) => {
    triggerHaptic('light');
    const next = new Date(viewYear, viewMonth + delta, 1, 12, 0, 0);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleDelete = () => {
    Alert.alert(
      `Delete "${habit.name}"?`,
      'This will remove the habit and all of its completion history.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteHabit(habit.id);
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={Boolean(habit)}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={['top', 'bottom']}
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            { backgroundColor: colors.surface, borderBottomColor: colors.borderSubtle },
          ]}
        >
          <Pressable onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </Pressable>
          <Text numberOfLines={1} style={[styles.headerTitle, { color: colors.textPrimary }]}>
            {habit.name}
          </Text>
          <Pressable
            onPress={() => {
              onClose();
              onEdit(habit);
            }}
            hitSlop={10}
          >
            <Text style={[styles.editText, { color: colors.accent }]}>Edit</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Identity Banner */}
          <View
            style={[
              styles.banner,
              { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
            ]}
          >
            <View style={[styles.bannerIcon, { backgroundColor: `${habit.color}1E` }]}>
              <Ionicons
                name={habit.icon as keyof typeof Ionicons.glyphMap}
                size={28}
                color={habit.color}
              />
            </View>
            <View style={styles.bannerInfo}>
              <Text style={[styles.bannerName, { color: colors.textPrimary }]}>
                {habit.name}
              </Text>
              <Text style={[styles.bannerSub, { color: colors.textSecondary }]}>
                {habit.description ||
                  (habit.type === 'counter'
                    ? `Goal: ${habit.targetCount} ${habit.unit || 'times'} per day`
                    : 'Daily habit check-in')}
              </Text>
            </View>
          </View>

          {/* 4-Stat Strip */}
          <View style={styles.statsGrid}>
            {[
              { label: 'Current', value: `${currentStreak}d` },
              { label: 'Best', value: `${bestStreak}d` },
              { label: 'Total', value: `${totalDone}` },
              { label: '30d Rate', value: `${rate30}%` },
            ].map((s) => (
              <View
                key={s.label}
                style={[
                  styles.statBox,
                  { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
                ]}
              >
                <Text style={[styles.statVal, { color: habit.color }]}>
                  {s.value}
                </Text>
                <Text style={[styles.statLbl, { color: colors.textMuted }]}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Interactive Monthly Calendar */}
          <View
            style={[
              styles.calendarCard,
              { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
            ]}
          >
            <View style={styles.monthBar}>
              <Pressable onPress={() => shiftMonth(-1)} hitSlop={10}>
                <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
              </Pressable>
              <Text style={[styles.monthTitle, { color: colors.textPrimary }]}>
                {formatMonthYear(viewYear, viewMonth)}
              </Text>
              <Pressable onPress={() => shiftMonth(1)} hitSlop={10}>
                <Ionicons name="chevron-forward" size={20} color={colors.textPrimary} />
              </Pressable>
            </View>

            <Text style={[styles.calHint, { color: colors.textMuted }]}>
              Tap any day to toggle completion
            </Text>

            <View style={styles.weekdayRow}>
              {weekdayHeaders.map((dow) => (
                <Text
                  key={dow}
                  style={[styles.weekdayText, { color: colors.textMuted }]}
                >
                  {DAY_LABELS[dow].short}
                </Text>
              ))}
            </View>

            <View style={styles.grid}>
              {monthCells.map((dateKey, idx) => {
                if (!dateKey) {
                  return <View key={`empty-${idx}`} style={styles.cell} />;
                }
                const done = isHabitCompletedOn(habit, logs, dateKey);
                const isToday = dateKey === todayKey;
                const isFuture = dateKey > todayKey;
                const dayNum = parseDateKey(dateKey).getDate();

                return (
                  <Pressable
                    key={dateKey}
                    disabled={isFuture}
                    onPress={() => toggleHabitOnDate(habit.id, dateKey)}
                    style={[
                      styles.cell,
                      {
                        backgroundColor: done ? habit.color : colors.surfaceMuted,
                        borderColor: isToday ? colors.textPrimary : 'transparent',
                        borderWidth: isToday ? 1.5 : 0,
                        opacity: isFuture ? 0.35 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.cellText,
                        { color: done ? '#FFFFFF' : colors.textPrimary },
                      ]}
                    >
                      {dayNum}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Delete Button */}
          <Pressable
            onPress={handleDelete}
            style={[
              styles.deleteBtn,
              { backgroundColor: colors.dangerSoft, borderColor: `${colors.danger}44` },
            ]}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={[styles.deleteText, { color: colors.danger }]}>
              Delete Habit
            </Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: spacing.md,
  },
  editText: {
    fontSize: 16,
    fontWeight: '700',
  },
  content: {
    padding: spacing.xl,
    paddingBottom: 40,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  bannerIcon: {
    width: 54,
    height: 54,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerInfo: {
    flex: 1,
    gap: 3,
  },
  bannerName: {
    fontSize: 18,
    fontWeight: '800',
  },
  bannerSub: {
    fontSize: 13,
    lineHeight: 18,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLbl: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  calendarCard: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    marginBottom: spacing.xl,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  calHint: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '13.2%',
    marginHorizontal: '0.5%',
    marginBottom: 6,
    aspectRatio: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    fontSize: 13,
    fontWeight: '700',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  deleteText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
