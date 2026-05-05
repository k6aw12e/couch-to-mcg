// ── Types ───────────────────────────────────────────────────────────

export type ActivityType =
  | 'easy_run'
  | 'long_run'
  | 'interval'
  | 'tempo'
  | 'hill_repeats'
  | 'rest'
  | 'cross_training'
  | 'gym'
  | 'custom';

export type Phase = 'base_building' | 'strength_power' | 'taper_peak';

export interface Profile {
  id?: number;
  name: string;
  goalTime: string; // e.g. "1:45:00"
  shoeModel: string;
  createdAt: string;
  syncEnabled: boolean;
  firebaseUid?: string;
}

export interface ScheduleDay {
  id?: number;
  date: string; // YYYY-MM-DD
  weekNumber: number;
  dayOfWeek: number; // 0=Sun..6=Sat
  phase: Phase;
  activityType: ActivityType;
  targetDistance: number; // km, 0 for non-running
  targetDuration: number; // minutes
  description: string;
  isCompleted: boolean;
  override?: ActivityType | null;
  overrideDescription?: string | null;
}

export interface RunLog {
  id?: number;
  date: string; // YYYY-MM-DD
  actualDistance: number; // km
  actualDuration: number; // minutes
  notes: string;
  effortRating: number; // 1-10
  route?: string;
  createdAt: string;
}

export interface CustomActivity {
  id?: number;
  name: string;
  icon: string;
  color: string;
}

export interface WeeklyStats {
  weekNumber: number;
  totalDistance: number;
  totalSessions: number;
  longestRun: number;
  avgEffort: number;
  completedDays: number;
  totalDays: number;
}

export interface AllTimeStats {
  totalDistance: number;
  totalSessions: number;
  longestRun: number;
  avgEffort: number;
  totalWeeks: number;
  completionRate: number;
  currentStreak: number;
  bestStreak: number;
}

export interface TrainingTip {
  id: number;
  text: string;
  category: 'motivation' | 'nutrition' | 'recovery' | 'technique' | 'race_day';
}
