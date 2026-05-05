import type { ScheduleDay, Phase, ActivityType } from '../types';
import { PHASE_DATE_RANGES, RACE_DATE } from '../constants';

// ── Weekly templates per phase ─────────────────────────────────────
// Each template is [Mon, Tue, Wed, Thu, Fri, Sat, Sun]

type WeekTemplate = {
  types: ActivityType[];
  distances: number[]; // km per day (0 for non-running)
  durations: number[]; // minutes
  descriptions: string[];
};

function baseWeek(
  runDist: number,
  longDist: number,
  easyDesc: string,
  longDesc: string,
): WeekTemplate {
  return {
    types: ['easy_run', 'rest', 'easy_run', 'rest', 'easy_run', 'long_run', 'rest'],
    distances: [runDist, 0, runDist, 0, runDist, longDist, 0],
    durations: [
      Math.round(runDist * 6),
      0,
      Math.round(runDist * 6),
      0,
      Math.round(runDist * 6),
      Math.round(longDist * 6),
      0,
    ],
    descriptions: [easyDesc, 'Rest and recover', easyDesc, 'Rest and recover', easyDesc, longDesc, 'Rest and recover'],
  };
}

function strengthWeek(
  easyDist: number,
  longDist: number,
  intervalMin: number,
  tempoDist: number,
): WeekTemplate {
  return {
    types: ['easy_run', 'interval', 'rest', 'tempo', 'gym', 'long_run', 'rest'],
    distances: [easyDist, tempoDist * 0.8, 0, tempoDist, 0, longDist, 0],
    durations: [
      Math.round(easyDist * 6),
      intervalMin,
      0,
      Math.round(tempoDist * 5.5),
      45,
      Math.round(longDist * 6),
      0,
    ],
    descriptions: [
      'Easy recovery run — keep it conversational',
      `Intervals — warm up, then ${intervalMin}min of work`,
      'Rest day — stretch and foam roll',
      `Tempo run — ${tempoDist}km at half-marathon pace`,
      'Strength session — squats, lunges, core, glutes',
      `Long run — ${longDist}km, steady effort`,
      'Full rest — let your body absorb the week',
    ],
  };
}

function taperWeek(longDist: number, tempoDist: number): WeekTemplate {
  return {
    types: ['easy_run', 'tempo', 'rest', 'easy_run', 'rest', 'long_run', 'rest'],
    distances: [5, tempoDist, 0, 5, 0, longDist, 0],
    durations: [30, Math.round(tempoDist * 5.5), 0, 30, 0, Math.round(longDist * 6), 0],
    descriptions: [
      'Easy 5km — shake out the legs',
      `Tempo ${tempoDist}km — race pace practice`,
      'Rest — visualisation and mental prep',
      'Easy 5km — keep it relaxed',
      'Rest or gentle walk',
      `Long run ${longDist}km — don't push, just cover the distance`,
      'Full rest',
    ],
  };
}

// ── Progressive overload helpers ───────────────────────────────────

function getBaseTemplate(weekIdx: number): WeekTemplate {
  // weeks 0-12, progressive build
  const easy = 3 + Math.floor(weekIdx * 0.4);
  const long = 5 + weekIdx * 0.8;
  return baseWeek(
    Math.min(easy, 8),
    Math.min(long, 21),
    `Easy ${Math.min(easy, 8)}km — conversational pace`,
    `Long run ${Math.min(long, 21).toFixed(1)}km — steady`,
  );
}

function getStrengthTemplate(weekIdx: number): WeekTemplate {
  // weeks 0-12
  const easy = 5 + Math.floor(weekIdx * 0.2);
  const long = 12 + weekIdx * 0.7;
  const intervalMin = 20 + weekIdx * 2;
  const tempo = 5 + Math.floor(weekIdx * 0.3);
  return strengthWeek(Math.min(easy, 10), Math.min(long, 26), Math.min(intervalMin, 45), Math.min(tempo, 8));
}

function getTaperTemplate(weekIdx: number): WeekTemplate {
  // weeks 0-9 (race week is shorter)
  const long = Math.max(21 - weekIdx * 2.5, 8);
  const tempo = Math.max(6 - weekIdx * 0.4, 3);
  return taperWeek(Math.round(long * 10) / 10, Math.round(tempo * 10) / 10);
}

// ── Main generator ─────────────────────────────────────────────────

export function generateSchedule(): ScheduleDay[] {
  const days: ScheduleDay[] = [];

  const phases: { phase: Phase; start: string; end: string }[] = [
    { phase: 'base_building', ...PHASE_DATE_RANGES.base_building },
    { phase: 'strength_power', ...PHASE_DATE_RANGES.strength_power },
    { phase: 'taper_peak', ...PHASE_DATE_RANGES.taper_peak },
  ];

  let globalWeek = 1;

  for (const { phase, start, end } of phases) {
    const startDate = new Date(start + 'T00:00:00');
    const endDate = new Date(end + 'T00:00:00');

    // Walk week-by-week
    const weekStarts: Date[] = [];
    let cursor = new Date(startDate);
    cursor.setDate(cursor.getDate() - ((cursor.getDay() + 6) % 7)); // align to Monday

    while (cursor <= endDate) {
      weekStarts.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 7);
    }

    weekStarts.forEach((weekStart, weekIdx) => {
      const template =
        phase === 'base_building'
          ? getBaseTemplate(weekIdx)
          : phase === 'strength_power'
            ? getStrengthTemplate(weekIdx)
            : getTaperTemplate(weekIdx);

      for (let d = 0; d < 7; d++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + d);
        const dateStr = date.toISOString().slice(0, 10);

        // Skip days outside phase range
        if (dateStr < start || dateStr > end) continue;

        days.push({
          date: dateStr,
          weekNumber: globalWeek,
          dayOfWeek: date.getDay(),
          phase,
          activityType: template.types[d],
          targetDistance: Math.round(template.distances[d] * 10) / 10,
          targetDuration: template.durations[d],
          description: template.descriptions[d],
          isCompleted: false,
        });
      }

      globalWeek++;
    });
  }

  return days;
}

// ── Race countdown ─────────────────────────────────────────────────

export function daysUntilRace(): number {
  const now = new Date();
  const race = new Date(RACE_DATE + 'T00:00:00');
  const diff = race.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function currentPhase(): Phase | null {
  const today = new Date().toISOString().slice(0, 10);
  for (const [phase, range] of Object.entries(PHASE_DATE_RANGES)) {
    if (today >= range.start && today <= range.end) return phase as Phase;
  }
  return null;
}
