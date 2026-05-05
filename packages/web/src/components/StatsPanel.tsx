import { useAppStore } from '../store/appStore';
import ProgressRing from './ProgressRing';

export default function StatsPanel() {
  const { weeklyStats, allTimeStats, schedule } = useAppStore();

  if (!allTimeStats) return null;

  const completedDays = schedule.filter((d) => d.isCompleted).length;
  const totalActiveDays = schedule.filter((d) => d.activityType !== 'rest').length;
  const progress = totalActiveDays > 0 ? Math.round((completedDays / totalActiveDays) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* All-time overview */}
      <div className="card">
        <h2 className="font-semibold text-slate-800 mb-4">All-Time Stats</h2>
        <div className="flex items-center gap-6 mb-4">
          <ProgressRing progress={progress} size={80} strokeWidth={5} />
          <div className="flex-1 grid grid-cols-2 gap-3">
            <StatBox label="Total Distance" value={`${allTimeStats.totalDistance} km`} />
            <StatBox label="Sessions" value={`${allTimeStats.totalSessions}`} />
            <StatBox label="Longest Run" value={`${allTimeStats.longestRun} km`} />
            <StatBox label="Avg Effort" value={`${allTimeStats.avgEffort} / 10`} />
            <StatBox label="Best Streak" value={`${allTimeStats.bestStreak} days`} />
            <StatBox label="Completion" value={`${allTimeStats.completionRate}%`} />
          </div>
        </div>
      </div>

      {/* Weekly breakdown */}
      <div className="card">
        <h2 className="font-semibold text-slate-800 mb-4">Weekly Breakdown</h2>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {weeklyStats.map((week) => (
            <div key={week.weekNumber} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
              <span className="text-sm font-medium text-slate-600">Week {week.weekNumber}</span>
              <div className="flex gap-4 text-xs text-slate-500">
                <span title="Distance">{week.totalDistance} km</span>
                <span title="Sessions">{week.totalSessions} sessions</span>
                <span title="Longest">{week.longestRun} km longest</span>
                <span title="Avg Effort">⚡ {week.avgEffort}</span>
                <span title="Completion" className="text-emerald-600 font-medium">
                  {week.totalDays > 0 ? Math.round((week.completedDays / week.totalDays) * 100) : 0}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded-xl px-3 py-2">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-sm font-bold text-slate-700">{value}</p>
    </div>
  );
}
