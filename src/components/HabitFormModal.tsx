import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { DayOfWeek, Habit, HabitTemplate, HabitType, TimeOfDay } from '../types/habit';
import { useHabits } from '../context/HabitContext';
import {
  ALL_DAYS,
  DAY_LABELS,
  HABIT_COLORS,
  HABIT_ICONS,
  HABIT_TEMPLATES,
  TIME_OF_DAY_OPTIONS,
} from '../constants/options';
import { radius, spacing } from '../constants/theme';

interface HabitFormModalProps {
  visible: boolean;
  editingHabit: Habit | null;
  onClose: () => void;
}

export function HabitFormModal({
  visible,
  editingHabit,
  onClose,
}: HabitFormModalProps) {
  const { colors, addHabit, updateHabit, triggerHaptic } = useHabits();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState(HABIT_ICONS[0]);
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [type, setType] = useState<HabitType>('boolean');
  const [targetCount, setTargetCount] = useState('5');
  const [unit, setUnit] = useState('mins');
  const [frequencyDays, setFrequencyDays] = useState<DayOfWeek[]>(ALL_DAYS);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('anytime');

  useEffect(() => {
    if (!visible) return;
    if (editingHabit) {
      setName(editingHabit.name);
      setDescription(editingHabit.description ?? '');
      setIcon(editingHabit.icon);
      setColor(editingHabit.color);
      setType(editingHabit.type);
      setTargetCount(String(editingHabit.targetCount || 1));
      setUnit(editingHabit.unit ?? 'times');
      setFrequencyDays(editingHabit.frequencyDays);
      setTimeOfDay(editingHabit.timeOfDay);
    } else {
      setName('');
      setDescription('');
      setIcon(HABIT_ICONS[0]);
      setColor(HABIT_COLORS[0]);
      setType('boolean');
      setTargetCount('8');
      setUnit('glasses');
      setFrequencyDays(ALL_DAYS);
      setTimeOfDay('anytime');
    }
  }, [visible, editingHabit]);

  const applyTemplate = (tpl: HabitTemplate) => {
    triggerHaptic('light');
    setName(tpl.name);
    setDescription(tpl.description);
    setIcon(tpl.icon);
    setColor(tpl.color);
    setType(tpl.type);
    setTargetCount(String(tpl.targetCount));
    setUnit(tpl.unit ?? 'times');
    setTimeOfDay(tpl.timeOfDay);
    setFrequencyDays(ALL_DAYS);
  };

  const toggleDay = (day: DayOfWeek) => {
    triggerHaptic('light');
    setFrequencyDays((prev) => {
      if (prev.includes(day)) {
        if (prev.length === 1) return prev; // Keep at least one day
        return prev.filter((d) => d !== day);
      }
      return [...prev, day].sort();
    });
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const parsedTarget =
      type === 'counter' ? Math.max(1, parseInt(targetCount, 10) || 1) : 1;

    const payload = {
      name: trimmed,
      description: description.trim() || undefined,
      icon,
      color,
      type,
      targetCount: parsedTarget,
      unit: type === 'counter' ? unit.trim() || 'times' : undefined,
      frequencyDays,
      timeOfDay,
    };

    if (editingHabit) {
      updateHabit(editingHabit.id, payload);
    } else {
      addHabit(payload);
    }
    onClose();
  };

  const canSave = name.trim().length > 0;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={['top', 'bottom']}
      >
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Top Bar */}
          <View
            style={[
              styles.header,
              { borderBottomColor: colors.borderSubtle, backgroundColor: colors.surface },
            ]}
          >
            <Pressable onPress={onClose} hitSlop={10}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
                Cancel
              </Text>
            </Pressable>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              {editingHabit ? 'Edit Habit' : 'New Habit'}
            </Text>
            <Pressable onPress={handleSave} disabled={!canSave} hitSlop={10}>
              <Text
                style={[
                  styles.saveText,
                  { color: canSave ? colors.accent : colors.textMuted },
                ]}
              >
                Save
              </Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Quick Templates (only when creating) */}
            {!editingHabit && (
              <View style={styles.section}>
                <Text style={[styles.label, { color: colors.textMuted }]}>
                  QUICK TEMPLATES
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.templateRow}
                >
                  {HABIT_TEMPLATES.map((tpl) => (
                    <Pressable
                      key={tpl.name}
                      onPress={() => applyTemplate(tpl)}
                      style={[
                        styles.templateChip,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.borderSubtle,
                        },
                      ]}
                    >
                      <Ionicons
                        name={tpl.icon as keyof typeof Ionicons.glyphMap}
                        size={15}
                        color={tpl.color}
                      />
                      <Text
                        style={[
                          styles.templateText,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {tpl.name}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Name & Note */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                HABIT DETAILS
              </Text>
              <View
                style={[
                  styles.inputCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Habit name (e.g., Drink Water)"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.input,
                    styles.inputDivider,
                    {
                      color: colors.textPrimary,
                      borderBottomColor: colors.borderSubtle,
                    },
                  ]}
                  maxLength={48}
                />
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Short motivation or cue (optional)"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { color: colors.textPrimary }]}
                  maxLength={90}
                />
              </View>
            </View>

            {/* Tracking Type */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                GOAL TYPE
              </Text>
              <View style={styles.segmentRow}>
                {(
                  [
                    { key: 'boolean', label: 'Simple Check-in', icon: 'checkmark-circle-outline' },
                    { key: 'counter', label: 'Target Count', icon: 'add-circle-outline' },
                  ] as const
                ).map((item) => {
                  const active = type === item.key;
                  return (
                    <Pressable
                      key={item.key}
                      onPress={() => {
                        triggerHaptic('light');
                        setType(item.key);
                      }}
                      style={[
                        styles.segmentBtn,
                        {
                          backgroundColor: active ? colors.accent : colors.surface,
                          borderColor: active ? colors.accent : colors.borderSubtle,
                        },
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={17}
                        color={active ? '#FFFFFF' : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.segmentText,
                          { color: active ? '#FFFFFF' : colors.textSecondary },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {type === 'counter' && (
                <View style={styles.counterInputsRow}>
                  <View
                    style={[
                      styles.counterBox,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text style={[styles.counterBoxLabel, { color: colors.textMuted }]}>
                      Daily Target
                    </Text>
                    <TextInput
                      value={targetCount}
                      onChangeText={(t) => setTargetCount(t.replace(/[^0-9]/g, ''))}
                      keyboardType="number-pad"
                      style={[styles.counterInput, { color: colors.textPrimary }]}
                      maxLength={4}
                    />
                  </View>
                  <View
                    style={[
                      styles.counterBox,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text style={[styles.counterBoxLabel, { color: colors.textMuted }]}>
                      Unit
                    </Text>
                    <TextInput
                      value={unit}
                      onChangeText={setUnit}
                      placeholder="glasses, mins..."
                      placeholderTextColor={colors.textMuted}
                      style={[styles.counterInput, { color: colors.textPrimary }]}
                      maxLength={16}
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Schedule Days */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                SCHEDULE
              </Text>
              <View style={styles.daysRow}>
                {ALL_DAYS.map((day) => {
                  const selected = frequencyDays.includes(day);
                  return (
                    <Pressable
                      key={day}
                      onPress={() => toggleDay(day)}
                      style={[
                        styles.dayCircle,
                        {
                          backgroundColor: selected ? color : colors.surface,
                          borderColor: selected ? color : colors.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayCircleText,
                          { color: selected ? '#FFFFFF' : colors.textSecondary },
                        ]}
                      >
                        {DAY_LABELS[day].letter}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Time of Day */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                TIME OF DAY
              </Text>
              <View style={styles.timeGrid}>
                {TIME_OF_DAY_OPTIONS.map((opt) => {
                  const active = timeOfDay === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => {
                        triggerHaptic('light');
                        setTimeOfDay(opt.key);
                      }}
                      style={[
                        styles.timeChip,
                        {
                          backgroundColor: active ? color : colors.surface,
                          borderColor: active ? color : colors.borderSubtle,
                        },
                      ]}
                    >
                      <Ionicons
                        name={opt.icon as keyof typeof Ionicons.glyphMap}
                        size={15}
                        color={active ? '#FFFFFF' : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.timeChipText,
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

            {/* Color Picker */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                COLOR
              </Text>
              <View style={styles.colorRow}>
                {HABIT_COLORS.map((swatch) => {
                  const selected = color === swatch;
                  return (
                    <Pressable
                      key={swatch}
                      onPress={() => {
                        triggerHaptic('light');
                        setColor(swatch);
                      }}
                      style={[
                        styles.colorDot,
                        {
                          backgroundColor: swatch,
                          borderWidth: selected ? 3 : 0,
                          borderColor: colors.textPrimary,
                        },
                      ]}
                    >
                      {selected && (
                        <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Icon Picker */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                ICON
              </Text>
              <View style={styles.iconGrid}>
                {HABIT_ICONS.map((glyph) => {
                  const selected = icon === glyph;
                  return (
                    <Pressable
                      key={glyph}
                      onPress={() => {
                        triggerHaptic('light');
                        setIcon(glyph);
                      }}
                      style={[
                        styles.iconCell,
                        {
                          backgroundColor: selected ? `${color}22` : colors.surface,
                          borderColor: selected ? color : colors.borderSubtle,
                        },
                      ]}
                    >
                      <Ionicons
                        name={glyph as keyof typeof Ionicons.glyphMap}
                        size={21}
                        color={selected ? color : colors.textSecondary}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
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
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '500',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '700',
  },
  scrollContent: {
    padding: spacing.xl,
    paddingBottom: 40,
  },
  section: {
    marginBottom: spacing.xl,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
    marginLeft: 2,
  },
  templateRow: {
    gap: spacing.sm,
  },
  templateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  templateText: {
    fontSize: 13,
    fontWeight: '600',
  },
  inputCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  input: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: 15,
  },
  inputDivider: {
    borderBottomWidth: 1,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
  },
  counterInputsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  counterBox: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  counterBoxLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  counterInput: {
    fontSize: 16,
    fontWeight: '700',
    paddingVertical: 2,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  dayCircle: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  dayCircleText: {
    fontSize: 13,
    fontWeight: '700',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  timeChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  iconCell: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
});
