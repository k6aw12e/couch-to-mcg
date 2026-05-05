import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface TodayCardProps {
  date: string;
  activityName: string;
  description: string;
  distanceKm?: number;
  isCompleted: boolean;
  onToggle: () => void;
}

export function TodayCard({
  date,
  activityName,
  description,
  distanceKm,
  isCompleted,
  onToggle,
}: TodayCardProps) {
  return (
    <View style={[styles.card, isCompleted && styles.completed]}>
      <Text style={styles.activity}>{activityName}</Text>
      <Text style={styles.description}>{description}</Text>
      {distanceKm ? <Text style={styles.distance}>{distanceKm} km</Text> : null}
      <TouchableOpacity
        style={[styles.button, isCompleted && styles.buttonDone]}
        onPress={onToggle}
      >
        <Text style={styles.buttonText}>
          {isCompleted ? 'Completed ✓' : 'Mark Complete'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#10b981',
    marginBottom: 12,
  },
  completed: { borderColor: '#94a3b8', opacity: 0.8 },
  activity: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  description: { fontSize: 14, color: '#64748b', marginBottom: 4 },
  distance: { fontSize: 14, fontWeight: '600', color: '#10b981', marginBottom: 8 },
  button: {
    backgroundColor: '#10b981',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDone: { backgroundColor: '#64748b' },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
