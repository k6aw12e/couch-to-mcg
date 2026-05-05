import { create } from 'zustand';
import type { Profile, ScheduleDay, RunLog, CustomActivity, WeeklyStats, AllTimeStats } from '@couch-to-mcg/core';
import { generateSchedule, computeWeeklyStats, computeAllTimeStats, daysUntilRace, currentPhase } from '@couch-to-mcg/core';
import { DexieStorage } from '../storage/DexieStorage';

interface AppState {
  // Data
  profile: Profile | null;
  schedule: ScheduleDay[];
  logs: RunLog[];
  customActivities: CustomActivity[];
  weeklyStats: WeeklyStats[];
  allTimeStats: AllTimeStats | null;

  // UI state
  loading: boolean;
  activeTab: 'today' | 'schedule' | 'stats' | 'profile';
  showLogModal: boolean;
  showEditPlanModal: boolean;
  showProfileModal: boolean;
  selectedDate: string | null;
  tipIndex: number;

  // Actions
  initialize: () => Promise<void>;
  setActiveTab: (tab: AppState['activeTab']) => void;
  setShowLogModal: (show: boolean, date?: string | null) => void;
  setShowEditPlanModal: (show: boolean, date?: string | null) => void;
  setShowProfileModal: (show: boolean) => void;
  saveProfile: (profile: Profile) => Promise<void>;
  toggleComplete: (date: string) => Promise<void>;
  saveLog: (log: RunLog) => Promise<void>;
  overrideDay: (date: string, activityType: string, description: string) => Promise<void>;
  addCustomActivity: (activity: CustomActivity) => Promise<void>;
  removeCustomActivity: (id: number) => Promise<void>;
  rotateTip: () => void;
  getDaysUntilRace: () => number;
  getCurrentPhase: () => string | null;
}

const storage = new DexieStorage();

export const useAppStore = create<AppState>((set, get) => ({
  profile: null,
  schedule: [],
  logs: [],
  customActivities: [],
  weeklyStats: [],
  allTimeStats: null,
  loading: true,
  activeTab: 'today',
  showLogModal: false,
  showEditPlanModal: false,
  showProfileModal: false,
  selectedDate: null,
  tipIndex: 0,

  initialize: async () => {
    const profile = await storage.getProfile();
    let schedule = await storage.getSchedule();
    const logs = await storage.getRunLogs();
    const customActivities = await storage.getCustomActivities();

    // Generate schedule if none exists
    if (schedule.length === 0) {
      schedule = generateSchedule();
      await storage.saveSchedule(schedule);
    }

    const weeklyStats = computeWeeklyStats(schedule, logs);
    const allTimeStats = computeAllTimeStats(schedule, logs);

    set({
      profile,
      schedule,
      logs,
      customActivities,
      weeklyStats,
      allTimeStats,
      loading: false,
    });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  setShowLogModal: (show, date) => set({ showLogModal: show, selectedDate: date ?? get().selectedDate }),
  setShowEditPlanModal: (show, date) => set({ showEditPlanModal: show, selectedDate: date ?? get().selectedDate }),
  setShowProfileModal: (show) => set({ showProfileModal: show }),

  saveProfile: async (profile) => {
    const saved = await storage.saveProfile(profile);
    set({ profile: saved });
  },

  toggleComplete: async (date) => {
    const day = get().schedule.find((d) => d.date === date);
    if (!day) return;
    const newCompleted = !day.isCompleted;
    await storage.updateScheduleDay(date, { isCompleted: newCompleted });
    const schedule = get().schedule.map((d) =>
      d.date === date ? { ...d, isCompleted: newCompleted } : d,
    );
    const weeklyStats = computeWeeklyStats(schedule, get().logs);
    const allTimeStats = computeAllTimeStats(schedule, get().logs);
    set({ schedule, weeklyStats, allTimeStats });
  },

  saveLog: async (log) => {
    const saved = await storage.saveRunLog(log);
    const logs = get().logs.filter((l) => l.date !== saved.date).concat(saved);
    const weeklyStats = computeWeeklyStats(get().schedule, logs);
    const allTimeStats = computeAllTimeStats(get().schedule, logs);
    set({ logs, weeklyStats, allTimeStats, showLogModal: false });
  },

  overrideDay: async (date, activityType, description) => {
    await storage.updateScheduleDay(date, {
      override: activityType as any,
      overrideDescription: description,
    });
    const schedule = get().schedule.map((d) =>
      d.date === date ? { ...d, override: activityType as any, overrideDescription: description } : d,
    );
    set({ schedule, showEditPlanModal: false });
  },

  addCustomActivity: async (activity) => {
    const saved = await storage.saveCustomActivity(activity);
    set({ customActivities: [...get().customActivities, saved] });
  },

  removeCustomActivity: async (id) => {
    await storage.deleteCustomActivity(id);
    set({ customActivities: get().customActivities.filter((a) => a.id !== id) });
  },

  rotateTip: () => set({ tipIndex: (get().tipIndex + 1) % 15 }),
  getDaysUntilRace: () => daysUntilRace(),
  getCurrentPhase: () => currentPhase(),
}));
