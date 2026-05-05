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
import { format, parseISO, startOfWeek, addWeeks, isSameWeek } from 'date-fns';
import { ActivityType } from '@couch-to-mcg/core';
import { useAppStore } from '../store/appStore';

export default function ScheduleScreen() {
  const { schedule, toggleCompletion, isLoading } = useAppStore();
  const [completing, setCompleting] = useState<string | null>(null);

  // Group schedule by week
  const weeks = useMemo(() => {
    const map = new Map<string, typeof schedule>();
    for (const day of schedule) {
      const d = parseISO(day.date);
      const wk = format(startOfWeek(d, { weekStartsOn: 1 }), 'yyyy-MM-dd');
      if (!map.has(wk)) map.set(wk, []);
      map.get(wk)!.push(day);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [schedule]);

  const currentWeekKey = format(
    startOfWeek(new Date(), { weekStartsOn: 1 }),
    'yyyy-MM-dd'
  );

  const handleToggle = async (date: string) => {
    setCompleting(date);
    try {
      await toggleCompletion(date);
    } finally {
      setCompleting(null);
    }
  };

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
        {weeks.map(([weekStart, days]) => {
          const isCurrentWeek = weekStart === currentWeekKey;
          return (
            <View
              key={weekStart}
              style={[styles.weekCard, isCurrentWeek && styles.currentWeekCard]}
            >
              <Text style={styles.weekTitle}>
                Week of {format(parseISO(weekStart), 'MMM d, yyyy')}
              </Text>
              {days.map(day => {
                const hasRuns = day.activities.some(a => a.activity !== ActivityType.REST);
                return (
                  <TouchableOpacity
                    key={day.date}
                    style={[
                      styles.dayRow,
                      day.isCompleted && styles.dayCompleted,
                    ]}
                    onPress={() => hasRuns ? handleToggle(day.date) : undefined}
                    disabled={completing === day.date}
                  >
                    <View style={styles.dayInfo}>
                      <Text style={styles.dayName}>
                        {format(parseISO(day.date), 'EEE')}
                      </Text>
                      <Text style={styles.dayDate}>
                        {format(parseISO(day.date), 'MMM d')}
                      </Text>
                    </View>
                    <View style={styles.dayActivities}>
                      {day.activities.map((a, i) => (
                        <Text key={a.id || i} style={styles.dayActivityText}>
                          {a.activity}{a.distanceKm ? ` — ${a.distanceKm}km` : ''}
                        </Text>
                      ))}
                    </View>
                    <View style={styles.dayStatus}>
                      {completing === day.date ? (
                        <ActivityIndicator size="small" color="#10b981" />
                      ) : day.isCompleted ? (
                        <Text style={styles.checkmark}>✓</Text>
                      ) : hasRuns ? (
                        <Text style={styles.circle}>○</Text>
                      ) : null}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  weekCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  currentWeekCard: { borderWidth: 2, borderColor: '#10b981' },
  weekTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 12 },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  dayCompleted: { opacity: 0.7 },
  dayInfo: { width: 60 },
  dayName: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  dayDate: { fontSize: 12, color: '#94a3b8' },
  dayActivities: { flex: 1 },
  dayActivityText: { fontSize: 13, color: '#475569' },
  dayStatus: { width: 30, alignItems: 'center' },
  checkmark: { fontSize: 18, color: '#10b981', fontWeight: '700' },
  circle: { fontSize: 18, color: '#cbd5e1' },
});
