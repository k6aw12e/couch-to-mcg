import { useState } from 'react';
import { useAppStore } from '../store/appStore';
import type { Profile } from '@couch-to-mcg/core';

export default function ProfileModal() {
  const { profile, saveProfile, setShowProfileModal } = useAppStore();

  const [name, setName] = useState(profile?.name ?? '');
  const [goalTime, setGoalTime] = useState(profile?.goalTime ?? '');
  const [shoeModel, setShoeModel] = useState(profile?.shoeModel ?? '');

  const handleSave = () => {
    const updated: Profile = {
      id: profile?.id,
      name,
      goalTime,
      shoeModel,
      createdAt: profile?.createdAt ?? new Date().toISOString(),
      syncEnabled: profile?.syncEnabled ?? false,
    };
    saveProfile(updated);
    setShowProfileModal(false);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowProfileModal(false)}>
      <div className="bg-white rounded-2xl shadow-lg max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">Profile</h2>
            <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-slate-600 text-xl">
              ×
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Goal Time</label>
              <input
                type="text"
                value={goalTime}
                onChange={(e) => setGoalTime(e.target.value)}
                className="input-field"
                placeholder="e.g. 1:45:00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Shoe Model</label>
              <input
                type="text"
                value={shoeModel}
                onChange={(e) => setShoeModel(e.target.value)}
                className="input-field"
                placeholder="e.g. Nike Pegasus 41"
              />
            </div>
          </div>

          <div className="flex gap-2 mt-6">
            <button onClick={handleSave} className="btn-primary flex-1">
              Save Profile
            </button>
            <button onClick={() => setShowProfileModal(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
