import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ThemePreference } from '../types/habit';
import { useHabits } from '../context/HabitContext';
import { radius, spacing } from '../constants/theme';

const THEME_OPTIONS: { key: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Light', icon: 'sunny-outline' },
  { key: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export function SettingsScreen() {
  const {
    habits,
    logs,
    settings,
    colors,
    updateSettings,
    loadSampleData,
    clearAllData,
    triggerHaptic,
  } = useHabits();

  const handleLoadSample = () => {
    Alert.alert(
      'Load Sample Habits?',
      'This replaces your current habits with 5 sample habits and 21 days of demo history.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Load Sample', onPress: loadSampleData },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Reset All Data?',
      'This permanently deletes all habits and completion history from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete Everything', style: 'destructive', onPress: clearAllData },
      ]
    );
  };

  const handleExport = async () => {
    try {
      const payload = JSON.stringify(
        { exportedAt: new Date().toISOString(), habits, logs },
        null,
        2
      );
      await Share.share({
        title: 'Stride Habit Tracker Backup',
        message: payload,
      });
    } catch {
      Alert.alert('Export cancelled');
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
        Settings
      </Text>
      <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
        Customize appearance, feedback, and local data
      </Text>

      {/* Appearance */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        APPEARANCE
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
        ]}
      >
        <View style={styles.themeRow}>
          {THEME_OPTIONS.map((opt) => {
            const active = settings.theme === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  triggerHaptic('light');
                  updateSettings({ theme: opt.key });
                }}
                style={[
                  styles.themeBtn,
                  {
                    backgroundColor: active ? colors.accent : colors.surfaceMuted,
                  },
                ]}
              >
                <Ionicons
                  name={opt.icon}
                  size={18}
                  color={active ? '#FFFFFF' : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.themeLabel,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Preferences */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        PREFERENCES
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
        ]}
      >
        <View style={[styles.row, { borderBottomColor: colors.borderSubtle, borderBottomWidth: 1 }]}>
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              Haptic Feedback
            </Text>
            <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
              Subtle vibration on check-ins and streaks
            </Text>
          </View>
          <Switch
            value={settings.hapticsEnabled}
            onValueChange={(v) => updateSettings({ hapticsEnabled: v })}
            trackColor={{ false: colors.surfaceMuted, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              Week Starts on Monday
            </Text>
            <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
              Applies to the 7-day strip and calendar view
            </Text>
          </View>
          <Switch
            value={settings.weekStartsOnMonday}
            onValueChange={(v) => updateSettings({ weekStartsOnMonday: v })}
            trackColor={{ false: colors.surfaceMuted, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* Data Management */}
      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        DATA & TESTING
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
        ]}
      >
        <Pressable
          onPress={handleExport}
          style={[styles.actionRow, { borderBottomColor: colors.borderSubtle, borderBottomWidth: 1 }]}
        >
          <Ionicons name="share-outline" size={20} color={colors.accent} />
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              Export JSON Backup
            </Text>
            <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
              Share or save your {habits.length} habits locally
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>

        <Pressable
          onPress={handleLoadSample}
          style={[styles.actionRow, { borderBottomColor: colors.borderSubtle, borderBottomWidth: 1 }]}
        >
          <Ionicons name="sparkles-outline" size={20} color={colors.success} />
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
              Load Demo Data
            </Text>
            <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
              Populate 5 sample habits with 21 days of history
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>

        <Pressable onPress={handleClearAll} style={styles.actionRow}>
          <Ionicons name="trash-outline" size={20} color={colors.danger} />
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: colors.danger }]}>
              Reset All Data
            </Text>
            <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
              Clear all habits and completion logs
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      </View>

      <Text style={[styles.footer, { color: colors.textMuted }]}>
        Stride Habit Tracker v1.0 • Stored privately on device
      </Text>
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
    marginBottom: spacing.xl,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
    marginLeft: 4,
  },
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    marginBottom: spacing.xl,
    overflow: 'hidden',
  },
  themeRow: {
    flexDirection: 'row',
    padding: spacing.sm,
    gap: spacing.sm,
  },
  themeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: radius.md,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: spacing.sm,
  },
});
