import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Habit, TimeOfDay } from '../types/habit';
import { useHabits } from '../context/HabitContext';
import { TIME_OF_DAY_OPTIONS } from '../constants/options';
import { radius, spacing } from '../constants/theme';
import { formatReadableDate, getGreeting, getTodayKey } from '../utils/date';
import {
  getDayCompletionSummary,
  getHabitCurrentStreak,
  isHabitCompletedOn,
  isHabitScheduledOn,
} from '../utils/stats';
import { DateStrip } from '../components/DateStrip';
import { ProgressRing } from '../components/ProgressRing';
import { HabitCard } from '../components/HabitCard';

interface TodayScreenProps {
  onSelectHabit: (habit: Habit) => void;
  onPressAdd: () => void;
}

export function TodayScreen({ onSelectHabit, onPressAdd }: TodayScreenProps) {
  const { habits, logs, colors, triggerHaptic } = useHabits();
  const [selectedDateKey, setSelectedDateKey] = useState<string>(getTodayKey());
  const [timeFilter, setTimeFilter] = useState<TimeOfDay | 'all'>('all');

  const todayKey = getTodayKey();
  const isToday = selectedDateKey === todayKey;

  const summary = useMemo(
    () => getDayCompletionSummary(habits, logs, selectedDateKey),
    [habits, logs, selectedDateKey]
  );

  const topStreak = useMemo(() => {
    return habits.reduce((max, h) => Math.max(max, getHabitCurrentStreak(h, logs)), 0);
  }, [habits, logs]);

  const scheduledHabits = useMemo(() => {
    const filtered = habits.filter((h) => {
      if (h.archived) return false;
      if (!isHabitScheduledOn(h, selectedDateKey)) return false;
      if (timeFilter !== 'all' && h.timeOfDay !== timeFilter) return false;
      return true;
    });

    // Incomplete habits first, completed habits gracefully sink below
    return [...filtered].sort((a, b) => {
      const aDone = isHabitCompletedOn(a, logs, selectedDateKey) ? 1 : 0;
      const bDone = isHabitCompletedOn(b, logs, selectedDateKey) ? 1 : 0;
      return aDone - bDone;
    });
  }, [habits, logs, selectedDateKey, timeFilter]);

  const statusMessage = useMemo(() => {
    if (summary.total === 0) return 'No habits scheduled for this day';
    if (summary.completed === summary.total) return 'All habits completed! Amazing work.';
    if (summary.completed === 0) return 'Start small—check off your first habit.';
    const remaining = summary.total - summary.completed;
    return `${remaining} ${remaining === 1 ? 'habit' : 'habits'} left to hit 100%`;
  }, [summary]);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.greeting, { color: colors.textMuted }]}>
            {getGreeting()}
          </Text>
          <Text style={[styles.dateTitle, { color: colors.textPrimary }]}>
            {formatReadableDate(selectedDateKey)}
          </Text>
        </View>
        {!isToday && (
          <Pressable
            onPress={() => {
              triggerHaptic('light');
              setSelectedDateKey(todayKey);
            }}
            style={[
              styles.todayJumpBtn,
              { backgroundColor: colors.accentSoft, borderColor: colors.accent },
            ]}
          >
            <Text style={[styles.todayJumpText, { color: colors.accent }]}>
              Today
            </Text>
          </Pressable>
        )}
      </View>

      {/* 7-Day Strip */}
      <DateStrip
        selectedDateKey={selectedDateKey}
        onSelectDate={setSelectedDateKey}
      />

      {/* Daily Progress Hero Card */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
        ]}
      >
        <ProgressRing
          progress={summary.ratio}
          color={summary.ratio >= 1 && summary.total > 0 ? colors.success : colors.accent}
          trackColor={colors.surfaceMuted}
          labelColor={colors.textPrimary}
          sublabelColor={colors.textMuted}
        />

        <View style={styles.heroInfo}>
          <Text style={[styles.heroHeadline, { color: colors.textPrimary }]}>
            {summary.completed} of {summary.total} completed
          </Text>
          <Text style={[styles.heroSubtext, { color: colors.textSecondary }]}>
            {statusMessage}
          </Text>

          <View style={styles.heroBadges}>
            <View
              style={[
                styles.heroBadge,
                { backgroundColor: `${colors.warning}1A` },
              ]}
            >
              <Ionicons name="flame" size={14} color={colors.warning} />
              <Text style={[styles.heroBadgeText, { color: colors.warning }]}>
                Best active: {topStreak}d
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Time-of-day filter pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {[{ key: 'all' as const, label: 'All', icon: 'apps-outline' }, ...TIME_OF_DAY_OPTIONS].map(
          (opt) => {
            const active = timeFilter === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  triggerHaptic('light');
                  setTimeFilter(opt.key);
                }}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? colors.accent : colors.surface,
                    borderColor: active ? colors.accent : colors.borderSubtle,
                  },
                ]}
              >
                <Ionicons
                  name={opt.icon as keyof typeof Ionicons.glyphMap}
                  size={14}
                  color={active ? '#FFFFFF' : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          }
        )}
      </ScrollView>

      {/* Habit List */}
      <View style={styles.listSection}>
        {scheduledHabits.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
            ]}
          >
            <View
              style={[styles.emptyIcon, { backgroundColor: colors.accentSoft }]}
            >
              <Ionicons name="sparkles-outline" size={28} color={colors.accent} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              {habits.length === 0
                ? 'Start building better habits'
                : 'Nothing scheduled here'}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {habits.length === 0
                ? 'Create your first habit or pick a quick template to begin tracking.'
                : 'Try switching the time filter or add a new habit for this day.'}
            </Text>
            <Pressable
              onPress={onPressAdd}
              style={[styles.emptyCta, { backgroundColor: colors.accent }]}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.emptyCtaText}>Add Habit</Text>
            </Pressable>
          </View>
        ) : (
          scheduledHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              dateKey={selectedDateKey}
              onPressCard={onSelectHabit}
            />
          ))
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  greeting: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  dateTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  todayJumpBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  todayJumpText: {
    fontSize: 13,
    fontWeight: '700',
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  heroHeadline: {
    fontSize: 17,
    fontWeight: '700',
  },
  heroSubtext: {
    fontSize: 13,
    lineHeight: 18,
  },
  heroBadges: {
    flexDirection: 'row',
    marginTop: 6,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  heroBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  filterRow: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listSection: {
    marginTop: spacing.xs,
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xxl,
    borderRadius: radius.xl,
    borderWidth: 1,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.full,
  },
  emptyCtaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
