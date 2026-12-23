import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useHabits } from '../context/HabitContext';
import { radius, spacing } from '../constants/theme';
import { getLastNDays } from '../utils/date';
import { getDayCompletionSummary } from '../utils/stats';

export function ActivityHeatmap() {
  const { habits, logs, colors } = useHabits();
  // 10 weeks = 70 days arranged in 10 columns x 7 rows
  const days = getLastNDays(70);
  const weeks: string[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const getCellColor = (ratio: number) => {
    if (ratio <= 0) return colors.surfaceMuted;
    if (ratio < 0.35) return `${colors.accent}44`;
    if (ratio < 0.7) return `${colors.accent}88`;
    if (ratio < 1) return `${colors.accent}CC`;
    return colors.accent;
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          10-Week Consistency
        </Text>
        <View style={styles.legend}>
          <Text style={[styles.legendText, { color: colors.textMuted }]}>Less</Text>
          {[0, 0.25, 0.55, 0.85, 1].map((r) => (
            <View
              key={r}
              style={[styles.legendCell, { backgroundColor: getCellColor(r) }]}
            />
          ))}
          <Text style={[styles.legendText, { color: colors.textMuted }]}>More</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {weeks.map((week, wIdx) => (
          <View key={wIdx} style={styles.column}>
            {week.map((dateKey) => {
              const summary = getDayCompletionSummary(habits, logs, dateKey);
              return (
                <View
                  key={dateKey}
                  style={[
                    styles.cell,
                    { backgroundColor: getCellColor(summary.ratio) },
                  ]}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '500',
  },
  legendCell: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
  },
  column: {
    flex: 1,
    gap: 5,
  },
  cell: {
    aspectRatio: 1,
    borderRadius: 5,
  },
});
