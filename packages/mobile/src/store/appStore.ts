import { create } from 'zustand';
import type {
  UserProfile,
  ScheduleDay,
  RunLog,
  DayOverride,
} from '@couch-to-mcg/core';
import { generateSchedule } from '@couch-to-mcg/core';
import { SQLiteStorage } from '../storage/SQLiteStorage';

const storage = new SQLiteStorage();

interface AppState {
  // Data
  profile: UserProfile | null;
  schedule: ScheduleDay[];
  runLogs: Record<string, RunLog>;
  overrides: Record<string, DayOverride>;
  customActivities: string[];

  // UI
  isLoading: boolean;
  isInitialized: boolean;

  // Actions
  initialize: () => Promise<void>;
  updateProfile: (profile: UserProfile) => Promise<void>;
  toggleCompletion: (date: string) => Promise<void>;
  updateLog: (date: string, log: RunLog) => Promise<void>;
  updateOverride: (date: string, override: DayOverride) => Promise<void>;
  addCustomActivity: (name: string) => Promise<void>;
  resetAllData: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  profile: null,
  schedule: [],
  runLogs: {},
  overrides: {},
  customActivities: [],
  isLoading: true,
  isInitialized: false,

  initialize: async () => {
    try {
      await storage.init();

      const profile = await storage.get<UserProfile>('couchToMcgProfile');
      const completedDates = await storage.get<string[]>('couchToMcgCompleted') || [];
      const runLogs = await storage.get<Record<string, RunLog>>('couchToMcgLogs') || {};
      const overrides = await storage.get<Record<string, DayOverride>>('couchToMcgOverrides') || {};
      const customActivities = await storage.get<string[]>('couchToMcgCustomActivities') || [];

      const defaultProfile: UserProfile = {
        name: 'Runner',
        goalTime: '2:00',
        shoeModel: '',
      };

      const schedule = generateSchedule(profile || defaultProfile, overrides, completedDates);

      set({
        profile: profile || defaultProfile,
        schedule,
        runLogs,
        overrides,
        customActivities,
        isLoading: false,
        isInitialized: true,
      });
    } catch (error) {
      console.error('Failed to initialize:', error);
      const defaultProfile: UserProfile = { name: 'Runner', goalTime: '2:00', shoeModel: '' };
      set({
        profile: defaultProfile,
        schedule: generateSchedule(defaultProfile, {}, []),
        isLoading: false,
        isInitialized: true,
      });
    }
  },

  updateProfile: async (profile) => {
    await storage.set('couchToMcgProfile', profile);
    const { overrides } = get();
    const completedDates = get().schedule
      .filter(d => d.isCompleted)
      .map(d => d.date);
    set({
      profile,
      schedule: generateSchedule(profile, overrides, completedDates),
    });
  },

  toggleCompletion: async (date) => {
    const { schedule } = get();
    const completedDates = schedule
      .filter(d => d.isCompleted)
      .map(d => d.date);
    const day = schedule.find(d => d.date === date);
    if (!day) return;

    let updated: string[];
    if (day.isCompleted) {
      updated = completedDates.filter(d => d !== date);
    } else {
      updated = [...completedDates, date];
    }

    await storage.set('couchToMcgCompleted', updated);
    const { profile, overrides } = get();
    set({ schedule: generateSchedule(profile, overrides, updated) });
  },

  updateLog: async (date, log) => {
    const { runLogs } = get();
    const updated = { ...runLogs, [date]: log };
    await storage.set('couchToMcgLogs', updated);
    set({ runLogs: updated });
  },

  updateOverride: async (date, override) => {
    const { overrides } = get();
    const updated = { ...overrides, [date]: override };
    await storage.set('couchToMcgOverrides', updated);
    const { profile, schedule } = get();
    const completedDates = schedule
      .filter(d => d.isCompleted)
      .map(d => d.date);
    set({
      overrides: updated,
      schedule: generateSchedule(profile, updated, completedDates),
    });
  },

  addCustomActivity: async (name) => {
    const { customActivities } = get();
    if (customActivities.includes(name)) return;
    const updated = [...customActivities, name];
    await storage.set('couchToMcgCustomActivities', updated);
    set({ customActivities: updated });
  },

  resetAllData: async () => {
    await storage.clear();
    const defaultProfile: UserProfile = { name: 'Runner', goalTime: '2:00', shoeModel: '' };
    set({
      profile: defaultProfile,
      schedule: generateSchedule(defaultProfile, {}, []),
      runLogs: {},
      overrides: {},
      customActivities: [],
    });
  },
}));
