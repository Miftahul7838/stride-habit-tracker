import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Habit } from '../types/habit';
import { useHabits } from '../context/HabitContext';
import { radius, spacing } from '../constants/theme';
import { getLastNDays } from '../utils/date';
import {
  getHabitCountOn,
  getHabitCurrentStreak,
  isHabitCompletedOn,
  isHabitScheduledOn,
} from '../utils/stats';

interface HabitCardProps {
  habit: Habit;
  dateKey: string;
  onPressCard: (habit: Habit) => void;
}

export function HabitCard({ habit, dateKey, onPressCard }: HabitCardProps) {
  const { logs, colors, toggleHabitOnDate, incrementHabitOnDate } = useHabits();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const count = getHabitCountOn(habit, logs, dateKey);
  const completed = isHabitCompletedOn(habit, logs, dateKey);
  const streak = getHabitCurrentStreak(habit, logs);
  const last7 = getLastNDays(7, dateKey);

  const pulse = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.96,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 180,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleToggle = () => {
    pulse();
    toggleHabitOnDate(habit.id, dateKey);
  };

  const handleStep = (delta: number) => {
    pulse();
    incrementHabitOnDate(habit.id, dateKey, delta);
  };

  const progressRatio =
    habit.type === 'counter'
      ? Math.min(1, count / Math.max(1, habit.targetCount))
      : completed
      ? 1
      : 0;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={() => onPressCard(habit)}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: completed ? `${habit.color}55` : colors.borderSubtle,
            opacity: pressed ? 0.92 : 1,
          },
        ]}
      >
        {/* Subtle progress fill bar at bottom for counter habits */}
        {habit.type === 'counter' && (
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: colors.surfaceMuted },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round(progressRatio * 100)}%`,
                  backgroundColor: habit.color,
                },
              ]}
            />
          </View>
        )}

        <View style={styles.topRow}>
          {/* Icon badge */}
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: completed ? habit.color : `${habit.color}1C`,
              },
            ]}
          >
            <Ionicons
              name={habit.icon as keyof typeof Ionicons.glyphMap}
              size={22}
              color={completed ? '#FFFFFF' : habit.color}
            />
          </View>

          {/* Info column */}
          <View style={styles.infoCol}>
            <View style={styles.titleRow}>
              <Text
                numberOfLines={1}
                style={[
                  styles.title,
                  {
                    color: colors.textPrimary,
                    textDecorationLine: completed ? 'line-through' : 'none',
                    opacity: completed ? 0.72 : 1,
                  },
                ]}
              >
                {habit.name}
              </Text>
              {streak > 0 && (
                <View
                  style={[
                    styles.streakBadge,
                    { backgroundColor: `${colors.warning}1E` },
                  ]}
                >
                  <Ionicons name="flame" size={12} color={colors.warning} />
                  <Text style={[styles.streakText, { color: colors.warning }]}>
                    {streak}d
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.metaRow}>
              <Text numberOfLines={1} style={[styles.subtitle, { color: colors.textSecondary }]}>
                {habit.type === 'counter'
                  ? `${count} / ${habit.targetCount} ${habit.unit || 'times'}`
                  : habit.description || 'Daily check-in'}
              </Text>
            </View>

            {/* Mini 7-day dots */}
            <View style={styles.dotsRow}>
              {last7.map((d) => {
                const done = isHabitCompletedOn(habit, logs, d);
                const scheduled = isHabitScheduledOn(habit, d);
                return (
                  <View
                    key={d}
                    style={[
                      styles.miniDot,
                      {
                        backgroundColor: done
                          ? habit.color
                          : scheduled
                          ? colors.surfaceMuted
                          : 'transparent',
                        borderColor:
                          !done && !scheduled ? colors.border : 'transparent',
                        borderWidth: !done && !scheduled ? 1 : 0,
                      },
                    ]}
                  />
                );
              })}
            </View>
          </View>

          {/* Action control */}
          {habit.type === 'counter' ? (
            <View style={styles.counterControls}>
              <Pressable
                onPress={() => handleStep(-1)}
                hitSlop={8}
                disabled={count <= 0}
                style={[
                  styles.stepBtn,
                  {
                    backgroundColor: colors.surfaceMuted,
                    opacity: count <= 0 ? 0.35 : 1,
                  },
                ]}
              >
                <Ionicons name="remove" size={16} color={colors.textPrimary} />
              </Pressable>
              <Pressable
                onPress={() => handleStep(1)}
                hitSlop={8}
                style={[
                  styles.stepBtn,
                  {
                    backgroundColor: completed ? habit.color : `${habit.color}22`,
                  },
                ]}
              >
                <Ionicons
                  name={completed ? 'checkmark' : 'add'}
                  size={18}
                  color={completed ? '#FFFFFF' : habit.color}
                />
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={handleToggle}
              hitSlop={10}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: completed }}
              style={[
                styles.checkBtn,
                {
                  backgroundColor: completed ? habit.color : 'transparent',
                  borderColor: completed ? habit.color : colors.border,
                },
              ]}
            >
              {completed && <Ionicons name="checkmark" size={20} color="#FFFFFF" />}
            </Pressable>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    flexShrink: 1,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  streakText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  miniDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  checkBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3.5,
  },
  progressFill: {
    height: '100%',
  },
});
