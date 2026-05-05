import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { subDays, startOfDay, isAfter, endOfDay, parseISO } from 'date-fns';
import { ActivityType } from '@couch-to-mcg/core';
import { useAppStore } from '../store/appStore';

export default function StatsScreen() {
  const { schedule, runLogs, isLoading } = useAppStore();

  const weeklyStats = useMemo(() => {
    const now = new Date();
    const sevenDaysAgo = startOfDay(subDays(now, 6));
    const weekDays = schedule.filter(day => {
      const d = parseISO(day.date);
      return (
        (isAfter(d, sevenDaysAgo) || d.getTime() === sevenDaysAgo.getTime()) &&
        !isAfter(d, endOfDay(now)) &&
        day.activities.some(a => a.activity !== ActivityType.REST)
      );
    });
    const completed = weekDays.filter(d => d.isCompleted);
    const totalDist = completed.reduce(
      (sum, d) => sum + d.activities.reduce((s, a) => s + (a.distanceKm || 0), 0),
      0
    );
    const efforts = completed
      .map(d => runLogs[d.date]?.perceivedEffort)
      .filter((e): e is number => e !== undefined);
    const avgEffort =
      efforts.length > 0
        ? (efforts.reduce((a, b) => a + b, 0) / efforts.length).toFixed(1)
        : '—';

    return {
      distance: totalDist.toFixed(1),
      completed: completed.length,
      scheduled: weekDays.length,
      avgEffort,
    };
  }, [schedule, runLogs]);

  const allTimeStats = useMemo(() => {
    const completed = schedule.filter(d => d.isCompleted);
    const totalDist = completed.reduce(
      (sum, d) => sum + d.activities.reduce((s, a) => s + (a.distanceKm || 0), 0),
      0
    );
    const longest = Math.max(
      ...completed.map(d =>
        d.activities.reduce((s, a) => s + (a.distanceKm || 0), 0)
      ),
      0
    );
    const sessions = completed.filter(d =>
      d.activities.some(a => a.activity !== ActivityType.REST)
    ).length;
    return {
      totalDistance: totalDist.toFixed(1),
      longestRun: longest.toFixed(1),
      totalSessions: sessions,
    };
  }, [schedule]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loader}>
        <ActivityIndicator size="large" color="#10b981" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>This Week</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{weeklyStats.distance}</Text>
            <Text style={styles.statLabel}>km run</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {weeklyStats.completed}/{weeklyStats.scheduled}
            </Text>
            <Text style={styles.statLabel}>workouts</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{weeklyStats.avgEffort}</Text>
            <Text style={styles.statLabel}>avg effort</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>All Time</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{allTimeStats.totalDistance}</Text>
            <Text style={styles.statLabel}>total km</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{allTimeStats.longestRun}</Text>
            <Text style={styles.statLabel}>longest run</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{allTimeStats.totalSessions}</Text>
            <Text style={styles.statLabel}>sessions</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 16,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  statValue: { fontSize: 28, fontWeight: '800', color: '#10b981' },
  statLabel: { fontSize: 13, color: '#64748b', marginTop: 4 },
});
