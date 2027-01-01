import {
  AttendanceRecord,
  Exercise,
  MembershipFeeInfo,
  WorkoutRoutine,
  WorkoutSession,
} from '@/types/workout';
import { toLocalDateKey } from '@/utils/units';

function isoDaysAgo(daysAgo: number, hour = 18, minute = 15): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function makeCurrentWeekDates(): number[] {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const daysSinceMonday = day === 0 ? 6 : day - 1;
  // Spread 3 mock sessions cleanly inside the current week when possible,
  // falling back to recent days if it's early in the week.
  if (daysSinceMonday >= 4) {
    return [1, 3, daysSinceMonday];
  }
  if (daysSinceMonday >= 2) {
    return [0, 1, daysSinceMonday];
  }
  if (daysSinceMonday === 1) {
    return [0, 1, 3];
  }
  return [0, 2, 4];
}

const weekOffsets = makeCurrentWeekDates();

export const INITIAL_EXERCISES: Exercise[] = [
  {
    id: 'ex-bench-press',
    name: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    equipment: 'Barbell',
    cues: [
      'Retract and depress shoulder blades into the bench before unracking.',
      'Lower the bar under control to your lower sternum with elbows at ~45°.',
      'Drive feet into the floor and press up and slightly back toward the rack.',
    ],
  },
  {
    id: 'ex-incline-db-press',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'Chest',
    equipment: 'Dumbbell',
    cues: [
      'Set the bench to 30° to bias upper clavicular pec fibers.',
      'Keep wrists stacked directly over elbows at the bottom stretch.',
      'Press smoothly without clanking dumbbells together at lockout.',
    ],
  },
  {
    id: 'ex-cable-fly',
    name: 'Cable Chest Fly',
    muscleGroup: 'Chest',
    equipment: 'Cable',
    cues: [
      'Take one step forward with a staggered stance for torso stability.',
      'Maintain a soft fixed bend in the elbows throughout the arc.',
      'Squeeze the chest for a full beat when hands meet in front.',
    ],
  },
  {
    id: 'ex-barbell-row',
    name: 'Barbell Bent-Over Row',
    muscleGroup: 'Back',
    equipment: 'Barbell',
    cues: [
      'Hinge at the hips to roughly a 45° torso angle with a braced neutral spine.',
      'Pull elbows back toward your hips rather than shrugging with upper traps.',
      'Pause briefly at the lower ribcage before lowering under control.',
    ],
  },
  {
    id: 'ex-lat-pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'Back',
    equipment: 'Cable',
    cues: [
      'Lock thighs firmly under the pad and lift your chest slightly.',
      'Initiate the pull by driving elbows down toward your back pockets.',
      'Control the eccentric all the way to a full overhead lat stretch.',
    ],
  },
  {
    id: 'ex-pull-up',
    name: 'Pull-Up',
    muscleGroup: 'Back',
    equipment: 'Bodyweight',
    cues: [
      'Start from a dead hang with shoulders engaged away from ears.',
      'Lead with your sternum toward the bar rather than craning your neck.',
      'Avoid kipping or swinging legs on the ascent.',
    ],
  },
  {
    id: 'ex-back-squat',
    name: 'Barbell Back Squat',
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    cues: [
      'Take a deep diaphragmatic brace into your belt/core before descending.',
      'Track knees smoothly over mid-foot and break at hips and knees together.',
      'Drive through the whole foot out of the hole while keeping chest proud.',
    ],
  },
  {
    id: 'ex-romanian-deadlift',
    name: 'Romanian Deadlift',
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    cues: [
      'Keep a slight soft knee bend and push hips straight back toward the wall.',
      'Shave the bar close along your thighs and shins the entire rep.',
      'Reverse the rep as soon as your hips stop traveling backward.',
    ],
  },
  {
    id: 'ex-leg-press',
    name: '45° Leg Press',
    muscleGroup: 'Legs',
    equipment: 'Machine',
    cues: [
      'Keep lower back and glutes glued to the pad at maximum depth.',
      'Place feet shoulder-width in the middle of the sled.',
      'Stop just short of locking knees out completely between reps.',
    ],
  },
  {
    id: 'ex-ohp',
    name: 'Overhead Barbell Press',
    muscleGroup: 'Shoulders',
    equipment: 'Barbell',
    cues: [
      'Squeeze glutes and quads tight so the lower back stays neutral.',
      'Tuck chin slightly to clear the bar path vertically over mid-foot.',
      'Push your head slightly forward once the bar passes forehead height.',
    ],
  },
  {
    id: 'ex-lateral-raise',
    name: 'Dumbbell Lateral Raise',
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    cues: [
      'Lean torso forward ~10° and sweep weights out toward the walls.',
      'Lead with elbows and stop around shoulder height without shrugging.',
      'Lower slowly for 2 seconds to keep tension on the medial delt.',
    ],
  },
  {
    id: 'ex-face-pull',
    name: 'Rope Face Pull',
    muscleGroup: 'Shoulders',
    equipment: 'Cable',
    cues: [
      'Set pulley at upper-chest to eye level and pull toward your forehead.',
      'Externally rotate hands so thumbs point behind you at peak contraction.',
      'Keep ribs down so you do not hyperextend the lower back.',
    ],
  },
  {
    id: 'ex-db-curl',
    name: 'Incline Dumbbell Curl',
    muscleGroup: 'Arms',
    equipment: 'Dumbbell',
    cues: [
      'Keep upper arms pinned vertically behind your torso on a 45° bench.',
      'Supinate pinky upward as you curl without swinging the elbow forward.',
      'Lower to full elbow extension on every rep.',
    ],
  },
  {
    id: 'ex-tricep-pushdown',
    name: 'Cable Tricep Pushdown',
    muscleGroup: 'Arms',
    equipment: 'Cable',
    cues: [
      'Pin elbows tight to your ribs throughout the entire set.',
      'Press down to a crisp triceps lockout and flare the rope slightly.',
      'Allow forearms to rise just past parallel before driving back down.',
    ],
  },
  {
    id: 'ex-hanging-leg-raise',
    name: 'Hanging Leg Raise',
    muscleGroup: 'Core',
    equipment: 'Bodyweight',
    cues: [
      'Curl pelvis upward toward your ribs rather than just swinging hips.',
      'Keep legs controlled on the descent to eliminate momentum.',
      'Exhale hard as knees or toes pass hip height.',
    ],
  },
  {
    id: 'ex-cable-crunch',
    name: 'Kneeling Cable Crunch',
    muscleGroup: 'Core',
    equipment: 'Cable',
    cues: [
      'Hold the rope against the sides of your head with arms locked in place.',
      'Flex your spine downward toward your pelvis instead of sitting back onto heels.',
      'Pause at the bottom crunch before slowly uncurling.',
    ],
  },
];

export const INITIAL_ROUTINES: WorkoutRoutine[] = [
  {
    id: 'routine-push',
    name: 'Push Day',
    estimatedMinutes: 48,
    exercises: [
      {
        exerciseId: 'ex-bench-press',
        restSeconds: 120,
        sets: [
          { id: 'r-p-1', weightKg: 40, reps: 10, completed: false, isWarmup: true },
          { id: 'r-p-2', weightKg: 65, reps: 8, completed: false },
          { id: 'r-p-3', weightKg: 65, reps: 8, completed: false },
          { id: 'r-p-4', weightKg: 65, reps: 8, completed: false },
        ],
      },
      {
        exerciseId: 'ex-incline-db-press',
        restSeconds: 90,
        sets: [
          { id: 'r-p-5', weightKg: 24, reps: 10, completed: false },
          { id: 'r-p-6', weightKg: 24, reps: 10, completed: false },
          { id: 'r-p-7', weightKg: 24, reps: 10, completed: false },
        ],
      },
      {
        exerciseId: 'ex-ohp',
        restSeconds: 90,
        sets: [
          { id: 'r-p-8', weightKg: 45, reps: 8, completed: false },
          { id: 'r-p-9', weightKg: 45, reps: 8, completed: false },
          { id: 'r-p-10', weightKg: 45, reps: 8, completed: false },
        ],
      },
      {
        exerciseId: 'ex-lateral-raise',
        restSeconds: 60,
        sets: [
          { id: 'r-p-11', weightKg: 10, reps: 14, completed: false },
          { id: 'r-p-12', weightKg: 10, reps: 14, completed: false },
          { id: 'r-p-13', weightKg: 10, reps: 14, completed: false },
        ],
      },
      {
        exerciseId: 'ex-tricep-pushdown',
        restSeconds: 60,
        sets: [
          { id: 'r-p-14', weightKg: 25, reps: 12, completed: false },
          { id: 'r-p-15', weightKg: 25, reps: 12, completed: false },
          { id: 'r-p-16', weightKg: 25, reps: 12, completed: false },
        ],
      },
    ],
  },
  {
    id: 'routine-pull',
    name: 'Pull Day',
    estimatedMinutes: 52,
    exercises: [
      {
        exerciseId: 'ex-barbell-row',
        restSeconds: 120,
        sets: [
          { id: 'r-pl-1', weightKg: 70, reps: 8, completed: false },
          { id: 'r-pl-2', weightKg: 70, reps: 8, completed: false },
          { id: 'r-pl-3', weightKg: 70, reps: 8, completed: false },
        ],
      },
      {
        exerciseId: 'ex-lat-pulldown',
        restSeconds: 90,
        sets: [
          { id: 'r-pl-4', weightKg: 57.5, reps: 10, completed: false },
          { id: 'r-pl-5', weightKg: 57.5, reps: 10, completed: false },
          { id: 'r-pl-6', weightKg: 57.5, reps: 10, completed: false },
        ],
      },
      {
        exerciseId: 'ex-face-pull',
        restSeconds: 60,
        sets: [
          { id: 'r-pl-7', weightKg: 20, reps: 15, completed: false },
          { id: 'r-pl-8', weightKg: 20, reps: 15, completed: false },
          { id: 'r-pl-9', weightKg: 20, reps: 15, completed: false },
        ],
      },
      {
        exerciseId: 'ex-db-curl',
        restSeconds: 60,
        sets: [
          { id: 'r-pl-10', weightKg: 14, reps: 12, completed: false },
          { id: 'r-pl-11', weightKg: 14, reps: 12, completed: false },
          { id: 'r-pl-12', weightKg: 14, reps: 12, completed: false },
        ],
      },
    ],
  },
  {
    id: 'routine-legs',
    name: 'Legs',
    estimatedMinutes: 56,
    exercises: [
      {
        exerciseId: 'ex-back-squat',
        restSeconds: 120,
        sets: [
          { id: 'r-l-1', weightKg: 60, reps: 8, completed: false, isWarmup: true },
          { id: 'r-l-2', weightKg: 100, reps: 6, completed: false },
          { id: 'r-l-3', weightKg: 100, reps: 6, completed: false },
          { id: 'r-l-4', weightKg: 100, reps: 6, completed: false },
        ],
      },
      {
        exerciseId: 'ex-romanian-deadlift',
        restSeconds: 120,
        sets: [
          { id: 'r-l-5', weightKg: 90, reps: 8, completed: false },
          { id: 'r-l-6', weightKg: 90, reps: 8, completed: false },
          { id: 'r-l-7', weightKg: 90, reps: 8, completed: false },
        ],
      },
      {
        exerciseId: 'ex-leg-press',
        restSeconds: 90,
        sets: [
          { id: 'r-l-8', weightKg: 160, reps: 12, completed: false },
          { id: 'r-l-9', weightKg: 160, reps: 12, completed: false },
          { id: 'r-l-10', weightKg: 160, reps: 12, completed: false },
        ],
      },
      {
        exerciseId: 'ex-hanging-leg-raise',
        restSeconds: 60,
        sets: [
          { id: 'r-l-11', weightKg: 0, reps: 12, completed: false },
          { id: 'r-l-12', weightKg: 0, reps: 12, completed: false },
          { id: 'r-l-13', weightKg: 0, reps: 12, completed: false },
        ],
      },
    ],
  },
  {
    id: 'routine-fullbody',
    name: 'Full Body',
    estimatedMinutes: 50,
    exercises: [
      {
        exerciseId: 'ex-back-squat',
        restSeconds: 120,
        sets: [
          { id: 'r-fb-1', weightKg: 95, reps: 6, completed: false },
          { id: 'r-fb-2', weightKg: 95, reps: 6, completed: false },
          { id: 'r-fb-3', weightKg: 95, reps: 6, completed: false },
        ],
      },
      {
        exerciseId: 'ex-bench-press',
        restSeconds: 90,
        sets: [
          { id: 'r-fb-4', weightKg: 62.5, reps: 8, completed: false },
          { id: 'r-fb-5', weightKg: 62.5, reps: 8, completed: false },
          { id: 'r-fb-6', weightKg: 62.5, reps: 8, completed: false },
        ],
      },
      {
        exerciseId: 'ex-pull-up',
        restSeconds: 90,
        sets: [
          { id: 'r-fb-7', weightKg: 0, reps: 9, completed: false },
          { id: 'r-fb-8', weightKg: 0, reps: 8, completed: false },
          { id: 'r-fb-9', weightKg: 0, reps: 8, completed: false },
        ],
      },
      {
        exerciseId: 'ex-cable-crunch',
        restSeconds: 60,
        sets: [
          { id: 'r-fb-10', weightKg: 35, reps: 15, completed: false },
          { id: 'r-fb-11', weightKg: 35, reps: 15, completed: false },
        ],
      },
    ],
  },
];

// Sessions ordered newest-first.
export const INITIAL_SESSIONS: WorkoutSession[] = [
  {
    id: 'sess-6',
    routineName: 'Push Day',
    startedAt: isoDaysAgo(weekOffsets[0], 18, 10),
    durationSeconds: 2820,
    totalVolumeKg: 4920,
    exercises: [
      {
        exerciseId: 'ex-bench-press',
        restSeconds: 120,
        sets: [
          { id: 's6-1', weightKg: 40, reps: 10, completed: true, isWarmup: true },
          { id: 's6-2', weightKg: 65, reps: 8, completed: true, isPR: true },
          { id: 's6-3', weightKg: 65, reps: 8, completed: true },
          { id: 's6-4', weightKg: 62.5, reps: 8, completed: true },
        ],
      },
      {
        exerciseId: 'ex-incline-db-press',
        restSeconds: 90,
        sets: [
          { id: 's6-5', weightKg: 24, reps: 10, completed: true },
          { id: 's6-6', weightKg: 24, reps: 10, completed: true },
          { id: 's6-7', weightKg: 24, reps: 9, completed: true },
        ],
      },
      {
        exerciseId: 'ex-ohp',
        restSeconds: 90,
        sets: [
          { id: 's6-8', weightKg: 45, reps: 8, completed: true },
          { id: 's6-9', weightKg: 45, reps: 8, completed: true },
          { id: 's6-10', weightKg: 42.5, reps: 8, completed: true },
        ],
      },
      {
        exerciseId: 'ex-tricep-pushdown',
        restSeconds: 60,
        sets: [
          { id: 's6-11', weightKg: 25, reps: 12, completed: true },
          { id: 's6-12', weightKg: 25, reps: 12, completed: true },
          { id: 's6-13', weightKg: 25, reps: 11, completed: true },
        ],
      },
    ],
  },
  {
    id: 'sess-5',
    routineName: 'Pull Day',
    startedAt: isoDaysAgo(weekOffsets[1], 17, 45),
    durationSeconds: 3120,
    totalVolumeKg: 4615,
    exercises: [
      {
        exerciseId: 'ex-barbell-row',
        restSeconds: 120,
        sets: [
          { id: 's5-1', weightKg: 70, reps: 8, completed: true, isPR: true },
          { id: 's5-2', weightKg: 70, reps: 8, completed: true },
          { id: 's5-3', weightKg: 67.5, reps: 8, completed: true },
        ],
      },
      {
        exerciseId: 'ex-lat-pulldown',
        restSeconds: 90,
        sets: [
          { id: 's5-4', weightKg: 57.5, reps: 10, completed: true },
          { id: 's5-5', weightKg: 57.5, reps: 10, completed: true },
          { id: 's5-6', weightKg: 55, reps: 10, completed: true },
        ],
      },
      {
        exerciseId: 'ex-face-pull',
        restSeconds: 60,
        sets: [
          { id: 's5-7', weightKg: 20, reps: 15, completed: true },
          { id: 's5-8', weightKg: 20, reps: 15, completed: true },
        ],
      },
      {
        exerciseId: 'ex-db-curl',
        restSeconds: 60,
        sets: [
          { id: 's5-9', weightKg: 14, reps: 12, completed: true },
          { id: 's5-10', weightKg: 14, reps: 11, completed: true },
          { id: 's5-11', weightKg: 14, reps: 10, completed: true },
        ],
      },
    ],
  },
  {
    id: 'sess-4',
    routineName: 'Legs',
    startedAt: isoDaysAgo(weekOffsets[2], 19, 0),
    durationSeconds: 3480,
    totalVolumeKg: 9380,
    exercises: [
      {
        exerciseId: 'ex-back-squat',
        restSeconds: 120,
        sets: [
          { id: 's4-1', weightKg: 60, reps: 8, completed: true, isWarmup: true },
          { id: 's4-2', weightKg: 100, reps: 6, completed: true, isPR: true },
          { id: 's4-3', weightKg: 100, reps: 6, completed: true },
          { id: 's4-4', weightKg: 95, reps: 6, completed: true },
        ],
      },
      {
        exerciseId: 'ex-romanian-deadlift',
        restSeconds: 120,
        sets: [
          { id: 's4-5', weightKg: 90, reps: 8, completed: true },
          { id: 's4-6', weightKg: 90, reps: 8, completed: true },
          { id: 's4-7', weightKg: 85, reps: 8, completed: true },
        ],
      },
      {
        exerciseId: 'ex-leg-press',
        restSeconds: 90,
        sets: [
          { id: 's4-8', weightKg: 160, reps: 12, completed: true },
          { id: 's4-9', weightKg: 160, reps: 12, completed: true },
          { id: 's4-10', weightKg: 150, reps: 12, completed: true },
        ],
      },
    ],
  },
  {
    id: 'sess-3',
    routineName: 'Full Body',
    startedAt: isoDaysAgo(7, 18, 30),
    durationSeconds: 2940,
    totalVolumeKg: 4285,
    exercises: [
      {
        exerciseId: 'ex-back-squat',
        restSeconds: 120,
        sets: [
          { id: 's3-1', weightKg: 95, reps: 6, completed: true },
          { id: 's3-2', weightKg: 95, reps: 6, completed: true },
          { id: 's3-3', weightKg: 95, reps: 6, completed: true },
        ],
      },
      {
        exerciseId: 'ex-bench-press',
        restSeconds: 90,
        sets: [
          { id: 's3-4', weightKg: 62.5, reps: 8, completed: true },
          { id: 's3-5', weightKg: 62.5, reps: 8, completed: true },
          { id: 's3-6', weightKg: 60, reps: 10, completed: true },
        ],
      },
      {
        exerciseId: 'ex-cable-crunch',
        restSeconds: 60,
        sets: [
          { id: 's3-7', weightKg: 35, reps: 15, completed: true },
          { id: 's3-8', weightKg: 35, reps: 15, completed: true },
        ],
      },
    ],
  },
  {
    id: 'sess-2',
    routineName: 'Push Day',
    startedAt: isoDaysAgo(10, 17, 55),
    durationSeconds: 2700,
    totalVolumeKg: 4410,
    exercises: [
      {
        exerciseId: 'ex-bench-press',
        restSeconds: 120,
        sets: [
          { id: 's2-1', weightKg: 60, reps: 10, completed: true },
          { id: 's2-2', weightKg: 60, reps: 9, completed: true },
          { id: 's2-3', weightKg: 60, reps: 8, completed: true },
        ],
      },
      {
        exerciseId: 'ex-incline-db-press',
        restSeconds: 90,
        sets: [
          { id: 's2-4', weightKg: 22, reps: 10, completed: true },
          { id: 's2-5', weightKg: 22, reps: 10, completed: true },
          { id: 's2-6', weightKg: 22, reps: 10, completed: true },
        ],
      },
      {
        exerciseId: 'ex-ohp',
        restSeconds: 90,
        sets: [
          { id: 's2-7', weightKg: 42.5, reps: 8, completed: true },
          { id: 's2-8', weightKg: 42.5, reps: 8, completed: true },
          { id: 's2-9', weightKg: 40, reps: 9, completed: true },
        ],
      },
      {
        exerciseId: 'ex-cable-fly',
        restSeconds: 60,
        sets: [
          { id: 's2-10', weightKg: 12.5, reps: 14, completed: true },
          { id: 's2-11', weightKg: 12.5, reps: 14, completed: true },
        ],
      },
    ],
  },
  {
    id: 'sess-1',
    routineName: 'Legs',
    startedAt: isoDaysAgo(14, 18, 20),
    durationSeconds: 3240,
    totalVolumeKg: 7980,
    exercises: [
      {
        exerciseId: 'ex-back-squat',
        restSeconds: 120,
        sets: [
          { id: 's1-1', weightKg: 90, reps: 6, completed: true },
          { id: 's1-2', weightKg: 90, reps: 6, completed: true },
          { id: 's1-3', weightKg: 90, reps: 6, completed: true },
        ],
      },
      {
        exerciseId: 'ex-romanian-deadlift',
        restSeconds: 120,
        sets: [
          { id: 's1-4', weightKg: 82.5, reps: 8, completed: true },
          { id: 's1-5', weightKg: 82.5, reps: 8, completed: true },
          { id: 's1-6', weightKg: 82.5, reps: 8, completed: true },
        ],
      },
      {
        exerciseId: 'ex-leg-press',
        restSeconds: 90,
        sets: [
          { id: 's1-7', weightKg: 140, reps: 12, completed: true },
          { id: 's1-8', weightKg: 140, reps: 12, completed: true },
          { id: 's1-9', weightKg: 140, reps: 12, completed: true },
        ],
      },
    ],
  },
];

function makeDueDateIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
}

export const INITIAL_MEMBERSHIP: MembershipFeeInfo = {
  memberName: 'Athlete',
  planName: 'Pro Monthly Pass',
  currencySymbol: '$',
  monthlyAmount: 49,
  dueDate: makeDueDateIso(),
  isPaid: false,
  lastPaidAt: isoDaysAgo(31, 10, 30),
  reminderEnabled: true,
  paymentHistory: [
    {
      id: 'pay-3',
      monthLabel: 'Previous Cycle',
      amount: 49,
      paidAt: isoDaysAgo(31, 10, 30),
      method: 'UPI / Card',
    },
    {
      id: 'pay-2',
      monthLabel: '2 Months Ago',
      amount: 49,
      paidAt: isoDaysAgo(61, 11, 15),
      method: 'UPI / Card',
    },
    {
      id: 'pay-1',
      monthLabel: '3 Months Ago',
      amount: 49,
      paidAt: isoDaysAgo(92, 9, 45),
      method: 'Cash',
    },
  ],
};

function buildInitialAttendance(): AttendanceRecord[] {
  const map = new Map<string, AttendanceRecord>();

  for (const s of INITIAL_SESSIONS) {
    const key = toLocalDateKey(s.startedAt);
    map.set(key, { dateKey: key, note: s.routineName });
  }

  const extraDays = [2, 4, 5, 8, 11, 13, 16, 18, 20, 22, 25, 27, 30, 34];
  for (const daysAgo of extraDays) {
    const key = toLocalDateKey(isoDaysAgo(daysAgo, 18, 0));
    if (!map.has(key)) {
      map.set(key, { dateKey: key, note: 'Gym Check-in' });
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    b.dateKey.localeCompare(a.dateKey)
  );
}

export const INITIAL_ATTENDANCE: AttendanceRecord[] = buildInitialAttendance();

