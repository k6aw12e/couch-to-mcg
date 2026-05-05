import type { ActivityType, Phase, TrainingTip } from '../types';

// ── Activity metadata ──────────────────────────────────────────────

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  easy_run: 'Easy Run',
  long_run: 'Long Run',
  interval: 'Interval Training',
  tempo: 'Tempo Run',
  hill_repeats: 'Hill Repeats',
  rest: 'Rest Day',
  cross_training: 'Cross Training',
  gym: 'Gym / Strength',
  custom: 'Custom',
};

export const ACTIVITY_ICONS: Record<ActivityType, string> = {
  easy_run: '🏃',
  long_run: '🏃‍♂️',
  interval: '⚡',
  tempo: '🔥',
  hill_repeats: '⛰️',
  rest: '😴',
  cross_training: '🚴',
  gym: '💪',
  custom: '🎯',
};

export const ACTIVITY_COLOURS: Record<ActivityType, string> = {
  easy_run: 'emerald',
  long_run: 'blue',
  interval: 'orange',
  tempo: 'red',
  hill_repeats: 'purple',
  rest: 'slate',
  cross_training: 'cyan',
  gym: 'amber',
  custom: 'pink',
};

// ── Phase metadata ─────────────────────────────────────────────────

export const PHASE_LABELS: Record<Phase, string> = {
  base_building: 'Base Building',
  strength_power: 'Strength & Power',
  taper_peak: 'Taper & Peak',
};

export const PHASE_DATE_RANGES: Record<Phase, { start: string; end: string }> = {
  base_building: { start: '2026-02-01', end: '2026-04-30' },
  strength_power: { start: '2026-05-01', end: '2026-07-31' },
  taper_peak: { start: '2026-08-01', end: '2026-10-11' },
};

// ── Race date ──────────────────────────────────────────────────────

export const RACE_DATE = '2026-10-11';
export const RACE_DISTANCE_KM = 21.1;

// ── Training tips ──────────────────────────────────────────────────

export const TRAINING_TIPS: TrainingTip[] = [
  { id: 1, text: 'Build your base gradually — increase weekly mileage by no more than 10%.', category: 'technique' },
  { id: 2, text: 'Eat carbs within 30 minutes of a long run to speed recovery.', category: 'nutrition' },
  { id: 3, text: 'Sleep is training. Aim for 7-9 hours, especially after hard sessions.', category: 'recovery' },
  { id: 4, text: "On rest days, foam roll or take a gentle walk. Your body builds strength when it recovers.", category: 'recovery' },
  { id: 5, text: 'Negative splits — start slow, finish strong. Practice this on every long run.', category: 'technique' },
  { id: 6, text: 'Trust the taper. Reduced volume means your body is absorbing all that training.', category: 'motivation' },
  { id: 7, text: 'Hydrate early and often. Don\'t wait until race day to practice your fueling strategy.', category: 'nutrition' },
  { id: 8, text: 'Consistency beats intensity. Showing up matters more than crushing every workout.', category: 'motivation' },
  { id: 9, text: 'Race day: nothing new. Wear tested shoes, eat tested food, run a tested pace.', category: 'race_day' },
  { id: 10, text: 'Visualise crossing the finish line at the MCG. That feeling is worth every early morning.', category: 'motivation' },
  { id: 11, text: 'Strength training isn\'t optional. Strong glutes and core prevent injuries.', category: 'technique' },
  { id: 12, text: 'If something hurts (not just aches), stop. One missed session beats six weeks off.', category: 'recovery' },
  { id: 13, text: 'Practice your race-day pace during tempo runs so it feels natural on Oct 11.', category: 'technique' },
  { id: 14, text: 'Lay out your gear the night before long runs. Remove every excuse to skip.', category: 'motivation' },
  { id: 15, text: 'The MCG crowd will carry you the last 2km. Save something for that moment.', category: 'race_day' },
];

// ── Effort rating labels ───────────────────────────────────────────

export const EFFORT_LABELS: Record<number, string> = {
  1: 'Barely trying',
  2: 'Very easy',
  3: 'Easy',
  4: 'Moderate-easy',
  5: 'Moderate',
  6: 'Moderate-hard',
  7: 'Hard',
  8: 'Very hard',
  9: 'Extremely hard',
  10: 'All-out max',
};
