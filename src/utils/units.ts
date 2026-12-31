import { WeightUnit, WorkoutSession, WorkoutSet } from '@/types/workout';

const KG_TO_LB = 2.20462262185;

/**
 * Converts internal kg weight to display unit, rounded cleanly to avoid float noise.
 */
export function kgToDisplay(weightKg: number, unit: WeightUnit): number {
  if (!Number.isFinite(weightKg) || weightKg <= 0) return 0;
  if (unit === 'kg') {
    return Math.round(weightKg * 10) / 10;
  }
  return Math.round(weightKg * KG_TO_LB * 2) / 2;
}

/**
 * Converts user-entered weight in the selected unit back to internal kg storage.
 */
export function displayToKg(displayWeight: number, unit: WeightUnit): number {
  if (!Number.isFinite(displayWeight) || displayWeight <= 0) return 0;
  if (unit === 'kg') {
    return Math.round(displayWeight * 100) / 100;
  }
  return Math.round((displayWeight / KG_TO_LB) * 1000) / 1000;
}

export function formatWeightValue(weightKg: number, unit: WeightUnit): string {
  const val = kgToDisplay(weightKg, unit);
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

export function formatWeight(
  weightKg: number,
  unit: WeightUnit,
  includeUnit = true
): string {
  const value = formatWeightValue(weightKg, unit);
  return includeUnit ? `${value} ${unit}` : value;
}

export function formatVolume(volumeKg: number, unit: WeightUnit): string {
  const converted =
    unit === 'kg' ? Math.round(volumeKg) : Math.round(volumeKg * KG_TO_LB);
  return `${converted.toLocaleString('en-US')} ${unit}`;
}

export function formatVolumeNumber(volumeKg: number, unit: WeightUnit): string {
  const converted =
    unit === 'kg' ? Math.round(volumeKg) : Math.round(volumeKg * KG_TO_LB);
  return converted.toLocaleString('en-US');
}

/**
 * Epley 1RM estimation formula in kg.
 */
export function estimate1RMKg(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return weightKg;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function formatDurationHMS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [hours, minutes, seconds]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

export function formatDurationMS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatDurationMinutes(totalSeconds: number): string {
  const minutes = Math.max(1, Math.round(totalSeconds / 60));
  return `${minutes}m`;
}

export function formatSessionDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatSessionFullDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function toLocalDateKey(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export interface WeekDaySlot {
  key: string;
  shortLabel: string;
  isToday: boolean;
  isFuture: boolean;
}

/**
 * Returns the 7 days (Mon -> Sun) for the week containing `referenceDate`.
 */
export function getCurrentWeekDays(referenceDate = new Date()): WeekDaySlot[] {
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const ref = new Date(referenceDate);
  ref.setHours(12, 0, 0, 0);
  const dayOfWeek = ref.getDay(); // 0 (Sun) - 6 (Sat)
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(ref);
  monday.setDate(ref.getDate() + diffToMonday);
  const todayKey = toLocalDateKey(referenceDate);

  return labels.map((shortLabel, idx) => {
    const slot = new Date(monday);
    slot.setDate(monday.getDate() + idx);
    const key = toLocalDateKey(slot);
    return {
      key,
      shortLabel,
      isToday: key === todayKey,
      isFuture: key > todayKey,
    };
  });
}

export function computeSessionVolumeKg(
  exercises: { sets: WorkoutSet[] }[]
): number {
  let total = 0;
  for (const ex of exercises) {
    for (const set of ex.sets) {
      if (set.completed) {
        total += set.weightKg * set.reps;
      }
    }
  }
  return Math.round(total);
}

export function countCompletedSets(
  exercises: { sets: WorkoutSet[] }[]
): number {
  let count = 0;
  for (const ex of exercises) {
    for (const set of ex.sets) {
      if (set.completed) count += 1;
    }
  }
  return count;
}

export function getLatestExerciseHistory(
  sessions: WorkoutSession[],
  exerciseId: string
): WorkoutSet[] | null {
  for (const session of sessions) {
    const match = session.exercises.find((e) => e.exerciseId === exerciseId);
    if (match && match.sets.length > 0) {
      return match.sets;
    }
  }
  return null;
}

export function formatPrevSetHint(
  sets: WorkoutSet[] | null,
  unit: WeightUnit
): string | null {
  if (!sets || sets.length === 0) return null;
  const workingSet =
    sets.find((s) => s.completed && !s.isWarmup) ??
    sets.find((s) => s.completed) ??
    sets[0];
  if (!workingSet) return null;
  return `Prev: ${formatWeight(workingSet.weightKg, unit)} × ${workingSet.reps}`;
}
