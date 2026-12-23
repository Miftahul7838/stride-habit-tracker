import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Habit } from '../types/habit';
import { useHabits } from '../context/HabitContext';
import { DAY_LABELS } from '../constants/options';
import { radius, spacing } from '../constants/theme';
import { getDayOfWeek, getLastNDays } from '../utils/date';
import {
  getDayCompletionSummary,
  getHabitBestStreak,
  getHabitCompletionRate,
  getHabitCurrentStreak,
  getOverallStats,
} from '../utils/stats';
import { ActivityHeatmap } from '../components/ActivityHeatmap';

interface StatsScreenProps {
  onSelectHabit: (habit: Habit) => void;
}

export function StatsScreen({ onSelectHabit }: StatsScreenProps) {
  const { habits, logs, colors } = useHabits();
  const activeHabits = useMemo(() => habits.filter((h) => !h.archived), [habits]);
  const overview = useMemo(() => getOverallStats(activeHabits, logs), [activeHabits, logs]);
  const last7 = useMemo(() => getLastNDays(7), []);

  const kpis = [
    {
      label: '30-Day Rate',
      value: `${overview.rate30d}%`,
      icon: 'trending-up-outline' as const,
      color: colors.accent,
    },
    {
      label: 'Best Streak',
      value: `${overview.bestStreak}d`,
      icon: 'flame-outline' as const,
      color: colors.warning,
    },
    {
      label: 'Total Done',
      value: `${overview.totalCompletions}`,
      icon: 'checkmark-done-outline' as const,
      color: colors.success,
    },
    {
      label: 'Active Streaks',
      value: `${overview.activeStreaks}`,
      icon: 'flash-outline' as const,
      color: '#EC4899',
    },
  ];

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
        Insights & Progress
      </Text>
      <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
        Track your momentum across every habit
      </Text>

      {/* KPI Grid */}
      <View style={styles.kpiGrid}>
        {kpis.map((item) => (
          <View
            key={item.label}
            style={[
              styles.kpiCard,
              { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
            ]}
          >
            <View style={[styles.kpiIcon, { backgroundColor: `${item.color}1C` }]}>
              <Ionicons name={item.icon} size={18} color={item.color} />
            </View>
            <Text style={[styles.kpiValue, { color: colors.textPrimary }]}>
              {item.value}
            </Text>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Last 7 Days Bar Chart */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
          Last 7 Days
        </Text>
        <View style={styles.barChartRow}>
          {last7.map((dateKey) => {
            const summary = getDayCompletionSummary(activeHabits, logs, dateKey);
            const pct = Math.round(summary.ratio * 100);
            const dow = getDayOfWeek(dateKey);

            return (
              <View key={dateKey} style={styles.barCol}>
                <Text style={[styles.barPct, { color: colors.textMuted }]}>
                  {pct}%
                </Text>
                <View
                  style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}
                >
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${Math.max(pct, 4)}%`,
                        backgroundColor:
                          pct === 100 ? colors.success : colors.accent,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barDay, { color: colors.textSecondary }]}>
                  {DAY_LABELS[dow].short}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* 10-Week Activity Heatmap */}
      <ActivityHeatmap />

      {/* Per-Habit Breakdown */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
          Habit Breakdown (30d)
        </Text>
        {activeHabits.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Add habits to see individual completion rates and streaks.
          </Text>
        ) : (
          activeHabits.map((habit) => {
            const rate = getHabitCompletionRate(habit, logs, 30);
            const current = getHabitCurrentStreak(habit, logs);
            const best = getHabitBestStreak(habit, logs);

            return (
              <Pressable
                key={habit.id}
                onPress={() => onSelectHabit(habit)}
                style={[
                  styles.habitRow,
                  { borderBottomColor: colors.borderSubtle },
                ]}
              >
                <View
                  style={[
                    styles.habitIcon,
                    { backgroundColor: `${habit.color}1C` },
                  ]}
                >
                  <Ionicons
                    name={habit.icon as keyof typeof Ionicons.glyphMap}
                    size={18}
                    color={habit.color}
                  />
                </View>

                <View style={styles.habitMeta}>
                  <View style={styles.habitTopLine}>
                    <Text
                      numberOfLines={1}
                      style={[styles.habitName, { color: colors.textPrimary }]}
                    >
                      {habit.name}
                    </Text>
                    <Text style={[styles.habitRate, { color: habit.color }]}>
                      {rate}%
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.progressTrack,
                      { backgroundColor: colors.surfaceMuted },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${rate}%`, backgroundColor: habit.color },
                      ]}
                    />
                  </View>

                  <Text style={[styles.habitSub, { color: colors.textMuted }]}>
                    Current streak: {current}d  •  Best: {best}d
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: 14,
    marginTop: 2,
    marginBottom: spacing.lg,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  kpiCard: {
    width: '47.5%',
    flexGrow: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
  },
  kpiIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  card: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  barChartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 148,
    gap: spacing.sm,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 6,
  },
  barPct: {
    fontSize: 10,
    fontWeight: '600',
  },
  barTrack: {
    width: '72%',
    flex: 1,
    borderRadius: radius.full,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: radius.full,
  },
  barDay: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  habitIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitMeta: {
    flex: 1,
    gap: 5,
  },
  habitTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  habitName: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    marginRight: spacing.sm,
  },
  habitRate: {
    fontSize: 14,
    fontWeight: '800',
  },
  progressTrack: {
    height: 6,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  habitSub: {
    fontSize: 12,
    fontWeight: '500',
  },
});
