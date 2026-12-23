import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { Habit } from './src/types/habit';
import { HabitProvider, useHabits } from './src/context/HabitContext';
import { TodayScreen } from './src/screens/TodayScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { BottomTabBar, TabKey } from './src/components/BottomTabBar';
import { HabitFormModal } from './src/components/HabitFormModal';
import { HabitDetailModal } from './src/components/HabitDetailModal';

function MainApp() {
  const { colors, isLoading } = useHabits();
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [formVisible, setFormVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [detailHabit, setDetailHabit] = useState<Habit | null>(null);

  const openCreateModal = () => {
    setEditingHabit(null);
    setFormVisible(true);
  };

  const openEditModal = (habit: Habit) => {
    setEditingHabit(habit);
    setFormVisible(true);
  };

  if (isLoading) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <StatusBar style={colors.isDark ? 'light' : 'dark'} />

      <View style={styles.content}>
        {activeTab === 'today' && (
          <TodayScreen
            onSelectHabit={setDetailHabit}
            onPressAdd={openCreateModal}
          />
        )}
        {activeTab === 'stats' && (
          <StatsScreen onSelectHabit={setDetailHabit} />
        )}
        {activeTab === 'settings' && <SettingsScreen />}
      </View>

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onPressAdd={openCreateModal}
      />

      <HabitFormModal
        visible={formVisible}
        editingHabit={editingHabit}
        onClose={() => {
          setFormVisible(false);
          setEditingHabit(null);
        }}
      />

      <HabitDetailModal
        habit={detailHabit}
        onClose={() => setDetailHabit(null)}
        onEdit={openEditModal}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <HabitProvider>
        <MainApp />
      </HabitProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
