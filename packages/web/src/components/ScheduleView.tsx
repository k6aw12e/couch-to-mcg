import { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { ACTIVITY_LABELS, ACTIVITY_ICONS, PHASE_LABELS } from '@couch-to-mcg/core';
import type { Phase } from '@couch-to-mcg/core';

export default function ScheduleView() {
  const { schedule, toggleComplete, setShowLogModal, setShowEditPlanModal } = useAppStore();
  const [selectedPhase, setSelectedPhase] = useState<Phase | 'all'>('all');
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);

  const filtered = schedule.filter((d) => {
    if (selectedPhase !== 'all' && d.phase !== selectedPhase) return false;
    if (selectedWeek !== null && d.weekNumber !== selectedWeek) return false;
    return true;
  });

  // Group by week
  const weeks = new Map<number, typeof filtered>();
  for (const day of filtered) {
    if (!weeks.has(day.weekNumber)) weeks.set(day.weekNumber, []);
    weeks.get(day.weekNumber)!.push(day);
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4">
      {/* Phase filters */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => { setSelectedPhase('all'); setSelectedWeek(null); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
            selectedPhase === 'all' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-500 border border-slate-200'
          }`}
        >
          All Phases
        </button>
        {(['base_building', 'strength_power', 'taper_peak'] as const).map((p) => (
          <button
            key={p}
            onClick={() => { setSelectedPhase(p); setSelectedWeek(null); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
              selectedPhase === p ? 'bg-emerald-500 text-white' : 'bg-white text-slate-500 border border-slate-200'
            }`}
          >
            {PHASE_LABELS[p]}
          </button>
        ))}
      </div>

      {/* Week cards */}
      {Array.from(weeks.entries()).map(([weekNum, days]) => (
        <div key={weekNum} className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm text-slate-700">Week {weekNum}</h3>
            <span className="text-xs text-slate-400">
              {days[0]?.date} → {days[days.length - 1]?.date}
            </span>
          </div>
          <div className="space-y-2">
            {days.map((day) => {
              const displayType = day.override || day.activityType;
              const isToday = day.date === today;

              return (
                <div
                  key={day.date}
                  className={`flex items-center justify-between p-2.5 rounded-xl transition-all duration-200 ${
                    isToday ? 'bg-emerald-50 border border-emerald-200' : 'bg-slate-50'
                  } ${day.isCompleted ? 'opacity-70' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleComplete(day.date)}
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200 ${
                        day.isCompleted
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 hover:border-emerald-400'
                      }`}
                    >
                      {day.isCompleted && '✓'}
                    </button>
                    <span className="text-sm">{ACTIVITY_ICONS[displayType]}</span>
                    <div>
                      <p className={`text-sm font-medium ${day.isCompleted ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                        {ACTIVITY_LABELS[displayType]}
                      </p>
                      <p className="text-xs text-slate-400">
                        {day.targetDistance > 0 ? `${day.targetDistance}km` : ''} 
                        {day.targetDuration > 0 ? ` · ${day.targetDuration}min` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {displayType !== 'rest' && (
                      <button
                        onClick={() => setShowLogModal(true, day.date)}
                        className="text-xs px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 transition-all duration-200"
                      >
                        📝
                      </button>
                    )}
                    <button
                      onClick={() => setShowEditPlanModal(true, day.date)}
                      className="text-xs px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 transition-all duration-200"
                    >
                      ✏️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
