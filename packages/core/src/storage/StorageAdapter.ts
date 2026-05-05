import type { Profile, ScheduleDay, RunLog, CustomActivity } from '../types';

export interface StorageAdapter {
  // Profile
  getProfile(): Promise<Profile | null>;
  saveProfile(profile: Profile): Promise<Profile>;

  // Schedule
  getSchedule(): Promise<ScheduleDay[]>;
  saveSchedule(days: ScheduleDay[]): Promise<void>;
  updateScheduleDay(date: string, updates: Partial<ScheduleDay>): Promise<void>;

  // Run logs
  getRunLogs(): Promise<RunLog[]>;
  getRunLogByDate(date: string): Promise<RunLog | null>;
  saveRunLog(log: RunLog): Promise<RunLog>;
  updateRunLog(id: number, updates: Partial<RunLog>): Promise<void>;
  deleteRunLog(id: number): Promise<void>;

  // Custom activities
  getCustomActivities(): Promise<CustomActivity[]>;
  saveCustomActivity(activity: CustomActivity): Promise<CustomActivity>;
  deleteCustomActivity(id: number): Promise<void>;

  // Bulk
  clearAll(): Promise<void>;
}
