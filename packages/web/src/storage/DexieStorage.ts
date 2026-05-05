import Dexie, { type Table } from 'dexie';
import type { Profile, ScheduleDay, RunLog, CustomActivity } from '@couch-to-mcg/core';
import type { StorageAdapter } from '@couch-to-mcg/core';

class CouchToMCGDB extends Dexie {
  profile!: Table<Profile, number>;
  schedule!: Table<ScheduleDay, number>;
  runLogs!: Table<RunLog, number>;
  customActivities!: Table<CustomActivity, number>;

  constructor() {
    super('CouchToMCG');
    this.version(1).stores({
      profile: '++id',
      schedule: '++id, date, weekNumber, phase',
      runLogs: '++id, date',
      customActivities: '++id, name',
    });
  }
}

const db = new CouchToMCGDB();

export class DexieStorage implements StorageAdapter {
  async getProfile(): Promise<Profile | null> {
    return (await db.profile.toArray())[0] ?? null;
  }

  async saveProfile(profile: Profile): Promise<Profile> {
    const existing = await this.getProfile();
    if (existing?.id) {
      await db.profile.update(existing.id, profile);
      return { ...profile, id: existing.id };
    }
    const id = await db.profile.add(profile);
    return { ...profile, id };
  }

  async getSchedule(): Promise<ScheduleDay[]> {
    return db.schedule.orderBy('date').toArray();
  }

  async saveSchedule(days: ScheduleDay[]): Promise<void> {
    await db.schedule.clear();
    await db.schedule.bulkAdd(
      days.map((d) => ({ ...d, id: undefined })),
    );
  }

  async updateScheduleDay(date: string, updates: Partial<ScheduleDay>): Promise<void> {
    const entry = await db.schedule.where('date').equals(date).first();
    if (entry?.id) {
      await db.schedule.update(entry.id, updates);
    }
  }

  async getRunLogs(): Promise<RunLog[]> {
    return db.runLogs.orderBy('date').reverse().toArray();
  }

  async getRunLogByDate(date: string): Promise<RunLog | null> {
    return (await db.runLogs.where('date').equals(date).first()) ?? null;
  }

  async saveRunLog(log: RunLog): Promise<RunLog> {
    const existing = await this.getRunLogByDate(log.date);
    if (existing?.id) {
      await db.runLogs.update(existing.id, log);
      return { ...log, id: existing.id };
    }
    const id = await db.runLogs.add(log);
    return { ...log, id };
  }

  async updateRunLog(id: number, updates: Partial<RunLog>): Promise<void> {
    await db.runLogs.update(id, updates);
  }

  async deleteRunLog(id: number): Promise<void> {
    await db.runLogs.delete(id);
  }

  async getCustomActivities(): Promise<CustomActivity[]> {
    return db.customActivities.toArray();
  }

  async saveCustomActivity(activity: CustomActivity): Promise<CustomActivity> {
    if (activity.id) {
      await db.customActivities.update(activity.id, activity);
      return activity;
    }
    const id = await db.customActivities.add(activity);
    return { ...activity, id };
  }

  async deleteCustomActivity(id: number): Promise<void> {
    await db.customActivities.delete(id);
  }

  async clearAll(): Promise<void> {
    await db.profile.clear();
    await db.schedule.clear();
    await db.runLogs.clear();
    await db.customActivities.clear();
  }
}
