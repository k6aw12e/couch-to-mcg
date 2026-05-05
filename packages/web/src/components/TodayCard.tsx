import { useAppStore } from '../store/appStore';
import { ACTIVITY_LABELS, ACTIVITY_ICONS, PHASE_LABELS } from '@couch-to-mcg/core';

export default function TodayCard() {
  const { schedule, toggleComplete, setShowLogModal, setShowEditPlanModal } = useAppStore();

  const today = new Date().toISOString().slice(0, 10);
  const todayDay = schedule.find((d) => d.date === today);

  if (!todayDay) {
    return (
      <div className="card text-center py-8">
        <p className="text-slate-500 text-sm">No training scheduled for today. Enjoy the rest! 🎉</p>
      </div>
    );
  }

  const displayType = todayDay.override || todayDay.activityType;
  const displayDesc = todayDay.overrideDescription || todayDay.description;

  return (
    <div className="card card-hover">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{ACTIVITY_ICONS[displayType]}</span>
          <div>
            <h2 className="font-semibold text-slate-800">{ACTIVITY_LABELS[displayType]}</h2>
            <p className="text-xs text-slate-400">{PHASE_LABELS[todayDay.phase]} · Week {todayDay.weekNumber}</p>
          </div>
        </div>
        <span className="text-xs text-slate-400 font-mono">{today}</span>
      </div>

      <p className="text-sm text-slate-600 mb-3">{displayDesc}</p>

      {(todayDay.targetDistance > 0 || todayDay.targetDuration > 0) && (
        <div className="flex gap-4 mb-4">
          {todayDay.targetDistance > 0 && (
            <div className="bg-emerald-50 rounded-xl px-3 py-1.5 text-center">
              <p className="text-xs text-emerald-600 font-medium">Distance</p>
              <p className="text-sm font-bold text-emerald-700">{todayDay.targetDistance} km</p>
            </div>
          )}
          {todayDay.targetDuration > 0 && (
            <div className="bg-amber-50 rounded-xl px-3 py-1.5 text-center">
              <p className="text-xs text-amber-600 font-medium">Duration</p>
              <p className="text-sm font-bold text-amber-700">{todayDay.targetDuration} min</p>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => toggleComplete(today)}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
            todayDay.isCompleted
              ? 'bg-emerald-500 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {todayDay.isCompleted ? '✅ Completed' : 'Mark Complete'}
        </button>

        {displayType !== 'rest' && (
          <button
            onClick={() => setShowLogModal(true, today)}
            className="btn-secondary text-sm"
          >
            📝 Log Run
          </button>
        )}

        <button
          onClick={() => setShowEditPlanModal(true, today)}
          className="btn-secondary text-sm"
          title="Customise this day"
        >
          ✏️
        </button>
      </div>
    </div>
  );
}
