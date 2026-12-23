import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useHabits } from '../context/HabitContext';
import { DAY_LABELS } from '../constants/options';
import { radius, spacing } from '../constants/theme';
import { getDayOfWeek, getTodayKey, getWeekDates, parseDateKey } from '../utils/date';
import { getDayCompletionSummary } from '../utils/stats';

interface DateStripProps {
  selectedDateKey: string;
  onSelectDate: (dateKey: string) => void;
}

export function DateStrip({ selectedDateKey, onSelectDate }: DateStripProps) {
  const { habits, logs, settings, colors, triggerHaptic } = useHabits();
  const todayKey = getTodayKey();
  const weekDates = getWeekDates(selectedDateKey, settings.weekStartsOnMonday);

  return (
    <View style={styles.row}>
      {weekDates.map((dateKey) => {
        const isSelected = dateKey === selectedDateKey;
        const isToday = dateKey === todayKey;
        const isFuture = dateKey > todayKey;
        const dow = getDayOfWeek(dateKey);
        const dayNum = parseDateKey(dateKey).getDate();
        const summary = getDayCompletionSummary(habits, logs, dateKey);
        const isPerfect = summary.total > 0 && summary.completed === summary.total;

        return (
          <Pressable
            key={dateKey}
            onPress={() => {
              triggerHaptic('light');
              onSelectDate(dateKey);
            }}
            style={({ pressed }) => [
              styles.dayPill,
              {
                backgroundColor: isSelected ? colors.accent : colors.surface,
                borderColor: isSelected
                  ? colors.accent
                  : isToday
                  ? colors.accent
                  : colors.borderSubtle,
                opacity: pressed ? 0.8 : isFuture && !isSelected ? 0.55 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.dayLabel,
                { color: isSelected ? '#FFFFFF' : colors.textMuted },
              ]}
            >
              {DAY_LABELS[dow].short}
            </Text>
            <Text
              style={[
                styles.dayNumber,
                { color: isSelected ? '#FFFFFF' : colors.textPrimary },
              ]}
            >
              {dayNum}
            </Text>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: isPerfect
                    ? isSelected
                      ? '#FFFFFF'
                      : colors.success
                    : summary.completed > 0
                    ? isSelected
                      ? 'rgba(255,255,255,0.65)'
                      : colors.accent
                    : 'transparent',
                },
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.lg,
    borderWidth: 1.5,
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  dayNumber: {
    fontSize: 15,
    fontWeight: '700',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 5,
  },
});
