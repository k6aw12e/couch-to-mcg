import { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { EFFORT_LABELS } from '@couch-to-mcg/core';
import type { RunLog } from '@couch-to-mcg/core';

export default function LogModal() {
  const { selectedDate, logs, saveLog, setShowLogModal } = useAppStore();
  const existingLog = logs.find((l) => l.date === selectedDate);

  const [distance, setDistance] = useState(existingLog?.actualDistance?.toString() ?? '');
  const [duration, setDuration] = useState(existingLog?.actualDuration?.toString() ?? '');
  const [effort, setEffort] = useState(existingLog?.effortRating ?? 5);
  const [notes, setNotes] = useState(existingLog?.notes ?? '');
  const [route, setRoute] = useState(existingLog?.route ?? '');

  const handleSave = () => {
    const log: RunLog = {
      date: selectedDate!,
      actualDistance: parseFloat(distance) || 0,
      actualDuration: parseInt(duration) || 0,
      effortRating: effort,
      notes,
      route: route || undefined,
      createdAt: new Date().toISOString(),
    };
    if (existingLog?.id) log.id = existingLog.id;
    saveLog(log);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowLogModal(false)}>
      <div className="bg-white rounded-2xl shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">Log Run</h2>
            <button onClick={() => setShowLogModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">
              ×
            </button>
          </div>

          <p className="text-sm text-slate-500 mb-4">{selectedDate}</p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Distance (km)</label>
              <input
                type="number"
                step="0.1"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                className="input-field"
                placeholder="e.g. 5.0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Duration (min)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="input-field"
                placeholder="e.g. 30"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">
                Perceived Effort: {effort} — {EFFORT_LABELS[effort]}
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={effort}
                onChange={(e) => setEffort(parseInt(e.target.value))}
                className="w-full accent-emerald-500"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>Easy</span>
                <span>Max</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Route</label>
              <input
                type="text"
                value={route}
                onChange={(e) => setRoute(e.target.value)}
                className="input-field"
                placeholder="e.g. Tan Track, Botanic Gardens"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field min-h-[80px] resize-none"
                placeholder="How did it feel?"
              />
            </div>
          </div>

          <div className="flex gap-2 mt-6">
            <button onClick={handleSave} className="btn-primary flex-1">
              Save Log
            </button>
            <button onClick={() => setShowLogModal(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
