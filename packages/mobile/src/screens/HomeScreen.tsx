import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, parseISO, isToday } from 'date-fns';
import { ActivityType } from '@couch-to-mcg/core';
import { useAppStore } from '../store/appStore';
import { ProgressRing } from '../components/ProgressRing';

export default function HomeScreen() {
  const { profile, schedule, toggleCompletion, isLoading, isInitialized } = useAppStore();
  const [completing, setCompleting] = useState<string | null>(null);

  const todayTask = schedule.find(d => isToday(parseISO(d.date)));

  const totalRuns = schedule.filter(d =>
    d.activities.some(a => a.activity !== ActivityType.REST)
  ).length;
  const completedRuns = schedule.filter(d =>
    d.isCompleted && d.activities.some(a => a.activity !== ActivityType.REST)
  ).length;
  const progress = totalRuns > 0 ? Math.round((completedRuns / totalRuns) * 100) : 0;

  const handleToggle = async (date: string) => {
    setCompleting(date);
    try {
      await toggleCompletion(date);
    } finally {
      setCompleting(null);
    }
  };

  if (isLoading || !isInitialized) {
    return (
      <SafeAreaView style={styles.loader}>
        <ActivityIndicator size="large" color="#10b981" />
        <Text style={styles.loaderText}>Loading your training plan...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>Hi, {profile?.name.toUpperCase()}</Text>
              <Text style={styles.goalText}>Goal: {profile?.goalTime} Half Marathon</Text>
            </View>
            <View style={styles.progressContainer}>
              <ProgressRing progress={progress} size={70} />
              <Text style={styles.progressLabel}>
                {completedRuns}/{totalRuns} runs
              </Text>
            </View>
          </View>
        </View>

        {/* Today's Card */}
        {todayTask && (
          <View style={[styles.todayCard, todayTask.isCompleted && styles.todayCompleted]}>
            <View style={styles.todayHeader}>
              <Text style={styles.todayTitle}>TODAY</Text>
              <Text style={styles.todayDate}>
                {format(parseISO(todayTask.date), 'EEE, MMM d')}
              </Text>
            </View>

            {todayTask.activities.map((activity, i) => (
              <View key={activity.id || i} style={styles.activityRow}>
                <Text style={styles.activityName}>{activity.activity}</Text>
                <Text style={styles.activityDesc}>{activity.description}</Text>
                {activity.distanceKm ? (
                  <Text style={styles.activityDistance}>{activity.distanceKm} km</Text>
                ) : null}
              </View>
            ))}

            <TouchableOpacity
              style={[
                styles.completeButton,
                todayTask.isCompleted && styles.completeButtonDone,
              ]}
              onPress={() => handleToggle(todayTask.date)}
              disabled={completing === todayTask.date}
            >
              <Text style={styles.completeButtonText}>
                {completing === todayTask.date
                  ? 'Saving...'
                  : todayTask.isCompleted
                    ? 'Completed ✓'
                    : 'Mark Complete'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!todayTask && (
          <View style={styles.noToday}>
            <Text style={styles.noTodayText}>Rest day today. Enjoy the recovery!</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  loaderText: { marginTop: 12, fontSize: 16, color: '#64748b' },
  header: {
    backgroundColor: '#0f172a',
    margin: -16,
    marginBottom: 0,
    padding: 24,
    paddingBottom: 40,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { color: '#f8fafc', fontSize: 24, fontWeight: '800' },
  goalText: { color: '#94a3b8', fontSize: 14, marginTop: 4 },
  progressContainer: { alignItems: 'center' },
  progressLabel: { color: '#94a3b8', fontSize: 12, marginTop: 4 },
  todayCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginTop: -16,
    borderWidth: 3,
    borderColor: '#10b981',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  todayCompleted: { borderColor: '#94a3b8', opacity: 0.8 },
  todayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  todayTitle: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  todayDate: {
    fontSize: 13,
    fontWeight: '600',
    color: '#10b981',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  activityRow: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  activityName: { fontSize: 17, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  activityDesc: { fontSize: 14, color: '#64748b', marginBottom: 2 },
  activityDistance: { fontSize: 14, fontWeight: '600', color: '#10b981' },
  completeButton: {
    backgroundColor: '#10b981',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  completeButtonDone: { backgroundColor: '#64748b' },
  completeButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  noToday: { padding: 40, alignItems: 'center' },
  noTodayText: { fontSize: 16, color: '#64748b' },
});
