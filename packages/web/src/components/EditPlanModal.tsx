import { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { ACTIVITY_LABELS, ACTIVITY_ICONS } from '@couch-to-mcg/core';
import type { ActivityType } from '@couch-to-mcg/core';

export default function EditPlanModal() {
  const { selectedDate, schedule, overrideDay, setShowEditPlanModal } = useAppStore();
  const day = schedule.find((d) => d.date === selectedDate);

  const [activityType, setActivityType] = useState<ActivityType>(day?.override || day?.activityType || 'easy_run');
  const [description, setDescription] = useState(day?.overrideDescription || day?.description || '');

  if (!selectedDate) return null;

  const activityTypes: ActivityType[] = [
    'easy_run', 'long_run', 'interval', 'tempo', 'hill_repeats',
    'rest', 'cross_training', 'gym', 'custom',
  ];

  const handleSave = () => {
    overrideDay(selectedDate, activityType, description);
  };

  const handleReset = () => {
    overrideDay(selectedDate, '', '');
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowEditPlanModal(false)}>
      <div className="bg-white rounded-2xl shadow-lg max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">Customise Day</h2>
            <button onClick={() => setShowEditPlanModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">
              ×
            </button>
          </div>

          <p className="text-sm text-slate-500 mb-4">{selectedDate}</p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Activity Type</label>
              <div className="grid grid-cols-3 gap-2">
                {activityTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => setActivityType(type)}
                    className={`flex items-center gap-1.5 p-2 rounded-xl text-xs font-medium transition-all duration-200 ${
                      activityType === type
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>{ACTIVITY_ICONS[type]}</span>
                    <span className="truncate">{ACTIVITY_LABELS[type]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field min-h-[60px] resize-none"
                placeholder="Custom description..."
              />
            </div>
          </div>

          <div className="flex gap-2 mt-6">
            <button onClick={handleSave} className="btn-primary flex-1">
              Save Changes
            </button>
            <button onClick={handleReset} className="btn-secondary">
              Reset
            </button>
            <button onClick={() => setShowEditPlanModal(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
