import type { ScheduleDay, RunLog, WeeklyStats, AllTimeStats } from '../types';

export function computeWeeklyStats(schedule: ScheduleDay[], logs: RunLog[]): WeeklyStats[] {
  const weekMap = new Map<number, { days: ScheduleDay[]; logs: RunLog[] }>();

  for (const day of schedule) {
    if (!weekMap.has(day.weekNumber)) weekMap.set(day.weekNumber, { days: [], logs: [] });
    weekMap.get(day.weekNumber)!.days.push(day);
  }

  for (const log of logs) {
    const matchingDay = schedule.find((d) => d.date === log.date);
    if (matchingDay) {
      const entry = weekMap.get(matchingDay.weekNumber);
      if (entry) entry.logs.push(log);
    }
  }

  const stats: WeeklyStats[] = [];

  for (const [weekNumber, { days, logs: weekLogs }] of weekMap) {
    const totalDistance = weekLogs.reduce((s, l) => s + l.actualDistance, 0);
    const totalSessions = days.filter((d) => d.isCompleted && d.activityType !== 'rest').length;
    const longestRun = weekLogs.length > 0 ? Math.max(...weekLogs.map((l) => l.actualDistance)) : 0;
    const efforts = weekLogs.filter((l) => l.effortRating > 0).map((l) => l.effortRating);
    const avgEffort = efforts.length > 0 ? efforts.reduce((s, e) => s + e, 0) / efforts.length : 0;
    const completedDays = days.filter((d) => d.isCompleted).length;

    stats.push({
      weekNumber,
      totalDistance: Math.round(totalDistance * 10) / 10,
      totalSessions,
      longestRun: Math.round(longestRun * 10) / 10,
      avgEffort: Math.round(avgEffort * 10) / 10,
      completedDays,
      totalDays: days.length,
    });
  }

  return stats.sort((a, b) => a.weekNumber - b.weekNumber);
}

export function computeAllTimeStats(schedule: ScheduleDay[], logs: RunLog[]): AllTimeStats {
  const totalDistance = logs.reduce((s, l) => s + l.actualDistance, 0);
  const totalSessions = schedule.filter((d) => d.isCompleted && d.activityType !== 'rest').length;
  const longestRun = logs.length > 0 ? Math.max(...logs.map((l) => l.actualDistance)) : 0;
  const efforts = logs.filter((l) => l.effortRating > 0).map((l) => l.effortRating);
  const avgEffort = efforts.length > 0 ? efforts.reduce((s, e) => s + e, 0) / efforts.length : 0;

  const weeks = new Set(schedule.map((d) => d.weekNumber));
  const completedDays = schedule.filter((d) => d.isCompleted).length;
  const nonRestDays = schedule.filter((d) => d.activityType !== 'rest').length;
  const completionRate = nonRestDays > 0 ? (completedDays / nonRestDays) * 100 : 0;

  // Streaks
  const sortedDays = schedule
    .filter((d) => d.isCompleted && d.activityType !== 'rest')
    .sort((a, b) => a.date.localeCompare(b.date));

  let currentStreak = 0;
  let bestStreak = 0;
  let streak = 0;

  for (let i = 0; i < sortedDays.length; i++) {
    if (i === 0) {
      streak = 1;
    } else {
      const prev = new Date(sortedDays[i - 1].date);
      const curr = new Date(sortedDays[i].date);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      streak = diffDays <= 2 ? streak + 1 : 1; // allow 1 rest day gap
    }
    if (streak > bestStreak) bestStreak = streak;
  }

  // Current streak: count backwards from today
  const today = new Date().toISOString().slice(0, 10);
  const recentCompleted = sortedDays.filter((d) => d.date <= today).reverse();
  currentStreak = 0;
  for (const day of recentCompleted) {
    currentStreak++;
    const dayDate = new Date(day.date);
    const expected = new Date(today);
    expected.setDate(expected.getDate() - currentStreak);
    // Allow some flexibility for rest days
    const diff = Math.abs(dayDate.getTime() - expected.getTime()) / (1000 * 60 * 60 * 24);
    if (diff > 2) break;
  }

  return {
    totalDistance: Math.round(totalDistance * 10) / 10,
    totalSessions,
    longestRun: Math.round(longestRun * 10) / 10,
    avgEffort: Math.round(avgEffort * 10) / 10,
    totalWeeks: weeks.size,
    completionRate: Math.round(completionRate * 10) / 10,
    currentStreak,
    bestStreak,
  };
}
