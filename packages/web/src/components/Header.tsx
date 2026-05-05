import { useAppStore } from '../store/appStore';
import { PHASE_LABELS } from '@couch-to-mcg/core';
import ProgressRing from './ProgressRing';

export default function Header() {
  const { profile, schedule, setShowProfileModal } = useAppStore();

  const completedDays = schedule.filter((d) => d.isCompleted).length;
  const totalActiveDays = schedule.filter((d) => d.activityType !== 'rest').length;
  const progress = totalActiveDays > 0 ? Math.round((completedDays / totalActiveDays) * 100) : 0;

  const phase = useAppStore.getState().getCurrentPhase();
  const daysLeft = useAppStore.getState().getDaysUntilRace();

  return (
    <header className="bg-white border-b border-slate-100 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ProgressRing progress={progress} size={56} strokeWidth={4} />
            <div>
              <h1 className="text-lg font-bold text-slate-800">
                {profile?.name ? `Hey, ${profile.name}` : 'Couch to MCG'}
              </h1>
              <p className="text-sm text-slate-500">
                {phase ? PHASE_LABELS[phase as keyof typeof PHASE_LABELS] : 'Pre-season'} · {daysLeft} days to race
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {profile?.goalTime && (
              <span className="text-xs font-medium bg-amber-50 text-amber-700 px-3 py-1 rounded-xl">
                🎯 {profile.goalTime}
              </span>
            )}
            <button
              onClick={() => setShowProfileModal(true)}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-all duration-200"
              title="Edit profile"
            >
              ⚙️
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
