import {
  AppFeedbackEntry,
  AttendanceRecord,
  DietPlan,
  Exercise,
  FoodItem,
  LoggedFoodEntry,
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

export const INITIAL_DIET_PLANS: DietPlan[] = [
  {
    id: 'diet-lean-gain',
    name: 'Lean Muscle Gain',
    goalLabel: 'Clean Surplus · High Protein',
    dailyCalorieTarget: 2500,
    proteinTargetG: 180,
    carbsTargetG: 280,
    fatTargetG: 70,
    meals: [
      {
        meal: 'Breakfast',
        title: 'Oats, Eggs & Whey',
        targetCalories: 600,
        suggestedFoods: ['Oats & Whey Bowl', 'Whole Eggs (3 Boiled)'],
      },
      {
        meal: 'Lunch',
        title: 'High-Protein Rice Bowl',
        targetCalories: 750,
        suggestedFoods: ['Grilled Chicken Breast (150g)', 'Steamed White Rice (1 cup)', 'Mixed Lentils / Dal (1 bowl)'],
      },
      {
        meal: 'Snack',
        title: 'Pre / Post Workout Fuel',
        targetCalories: 420,
        suggestedFoods: ['Whey Protein Shake (1 scoop)', 'Banana (1 medium)', 'Almonds (30g handful)'],
      },
      {
        meal: 'Dinner',
        title: 'Balanced Recovery Meal',
        targetCalories: 730,
        suggestedFoods: ['Salmon & Sweet Potato', 'Whole Wheat Roti (2 pcs)'],
      },
    ],
  },
  {
    id: 'diet-fat-loss',
    name: 'Fat Loss / Cut',
    goalLabel: 'Calorie Deficit · Muscle Retention',
    dailyCalorieTarget: 1950,
    proteinTargetG: 175,
    carbsTargetG: 175,
    fatTargetG: 55,
    meals: [
      {
        meal: 'Breakfast',
        title: 'Egg Whites & Fruit',
        targetCalories: 420,
        suggestedFoods: ['Egg White Omelette (4 whites)', 'Greek Yogurt + Berries'],
      },
      {
        meal: 'Lunch',
        title: 'Lean Chicken & Greens',
        targetCalories: 600,
        suggestedFoods: ['Grilled Chicken Breast (150g)', 'Steamed White Rice (1 cup)'],
      },
      {
        meal: 'Snack',
        title: 'Protein Shake & Fruit',
        targetCalories: 260,
        suggestedFoods: ['Whey Protein Shake (1 scoop)', 'Banana (1 medium)'],
      },
      {
        meal: 'Dinner',
        title: 'Light High-Protein Dinner',
        targetCalories: 670,
        suggestedFoods: ['Paneer Bhurji (150g)', 'Whole Wheat Roti (2 pcs)'],
      },
    ],
  },
  {
    id: 'diet-recomp',
    name: 'Maintenance / Recomp',
    goalLabel: 'Steady Energy · Balanced Macros',
    dailyCalorieTarget: 2250,
    proteinTargetG: 165,
    carbsTargetG: 240,
    fatTargetG: 68,
    meals: [
      {
        meal: 'Breakfast',
        title: 'Peanut Butter Toast & Shake',
        targetCalories: 520,
        suggestedFoods: ['Peanut Butter Toast (2 slices)', 'Whey Protein Shake (1 scoop)'],
      },
      {
        meal: 'Lunch',
        title: 'Chicken Wrap & Yogurt',
        targetCalories: 650,
        suggestedFoods: ['Turkey / Chicken Wrap', 'Greek Yogurt + Berries'],
      },
      {
        meal: 'Snack',
        title: 'Nuts & Banana',
        targetCalories: 320,
        suggestedFoods: ['Almonds (30g handful)', 'Banana (1 medium)'],
      },
      {
        meal: 'Dinner',
        title: 'Salmon & Sweet Potato',
        targetCalories: 760,
        suggestedFoods: ['Salmon & Sweet Potato', 'Mixed Lentils / Dal (1 bowl)'],
      },
    ],
  },
];

export const INITIAL_FOOD_CATALOG: FoodItem[] = [
  {
    id: 'food-oats-whey',
    name: 'Oats & Whey Bowl',
    servingLabel: '1 bowl (80g oats + 1 scoop)',
    calories: 380,
    proteinG: 32,
    carbsG: 48,
    fatG: 7,
    category: 'Meal',
  },
  {
    id: 'food-eggs',
    name: 'Whole Eggs (3 Boiled)',
    servingLabel: '3 large eggs',
    calories: 210,
    proteinG: 18,
    carbsG: 2,
    fatG: 15,
    category: 'Protein',
  },
  {
    id: 'food-egg-whites',
    name: 'Egg White Omelette (4 whites)',
    servingLabel: '1 omelette w/ veggies',
    calories: 140,
    proteinG: 22,
    carbsG: 6,
    fatG: 2,
    category: 'Protein',
  },
  {
    id: 'food-chicken',
    name: 'Grilled Chicken Breast (150g)',
    servingLabel: '150g cooked',
    calories: 248,
    proteinG: 46,
    carbsG: 0,
    fatG: 5,
    category: 'Protein',
  },
  {
    id: 'food-rice',
    name: 'Steamed White Rice (1 cup)',
    servingLabel: '1 cooked cup (160g)',
    calories: 205,
    proteinG: 4,
    carbsG: 45,
    fatG: 1,
    category: 'Carbs',
  },
  {
    id: 'food-paneer',
    name: 'Paneer Bhurji (150g)',
    servingLabel: '150g serving',
    calories: 310,
    proteinG: 21,
    carbsG: 6,
    fatG: 22,
    category: 'Protein',
  },
  {
    id: 'food-yogurt',
    name: 'Greek Yogurt + Berries',
    servingLabel: '170g cup',
    calories: 180,
    proteinG: 16,
    carbsG: 18,
    fatG: 4,
    category: 'Protein',
  },
  {
    id: 'food-whey',
    name: 'Whey Protein Shake (1 scoop)',
    servingLabel: '1 scoop in water',
    calories: 120,
    proteinG: 24,
    carbsG: 3,
    fatG: 2,
    category: 'Protein',
  },
  {
    id: 'food-banana',
    name: 'Banana (1 medium)',
    servingLabel: '1 medium (~118g)',
    calories: 105,
    proteinG: 1,
    carbsG: 27,
    fatG: 0,
    category: 'Carbs',
  },
  {
    id: 'food-pb-toast',
    name: 'Peanut Butter Toast (2 slices)',
    servingLabel: '2 whole-wheat slices + 2 tbsp',
    calories: 340,
    proteinG: 12,
    carbsG: 34,
    fatG: 17,
    category: 'Fats',
  },
  {
    id: 'food-salmon',
    name: 'Salmon & Sweet Potato',
    servingLabel: '1 plate (150g salmon + 200g)',
    calories: 490,
    proteinG: 38,
    carbsG: 42,
    fatG: 18,
    category: 'Meal',
  },
  {
    id: 'food-dal',
    name: 'Mixed Lentils / Dal (1 bowl)',
    servingLabel: '1 medium bowl (200g)',
    calories: 230,
    proteinG: 14,
    carbsG: 38,
    fatG: 3,
    category: 'Meal',
  },
  {
    id: 'food-roti',
    name: 'Whole Wheat Roti (2 pcs)',
    servingLabel: '2 medium rotis',
    calories: 210,
    proteinG: 6,
    carbsG: 40,
    fatG: 2,
    category: 'Carbs',
  },
  {
    id: 'food-almonds',
    name: 'Almonds (30g handful)',
    servingLabel: '30g (~23 almonds)',
    calories: 175,
    proteinG: 6,
    carbsG: 6,
    fatG: 15,
    category: 'Fats',
  },
  {
    id: 'food-wrap',
    name: 'Turkey / Chicken Wrap',
    servingLabel: '1 wrap',
    calories: 410,
    proteinG: 34,
    carbsG: 42,
    fatG: 11,
    category: 'Meal',
  },
];

export const INITIAL_FOOD_LOG: LoggedFoodEntry[] = [
  {
    id: 'log-1',
    foodId: 'food-oats-whey',
    name: 'Oats & Whey Bowl',
    meal: 'Breakfast',
    servings: 1,
    caloriesPerServing: 380,
    proteinPerServing: 32,
    carbsPerServing: 48,
    fatPerServing: 7,
    calories: 380,
    proteinG: 32,
    carbsG: 48,
    fatG: 7,
    loggedAt: isoDaysAgo(0, 8, 30),
  },
  {
    id: 'log-2',
    foodId: 'food-eggs',
    name: 'Whole Eggs (3 Boiled)',
    meal: 'Breakfast',
    servings: 1,
    caloriesPerServing: 210,
    proteinPerServing: 18,
    carbsPerServing: 2,
    fatPerServing: 15,
    calories: 210,
    proteinG: 18,
    carbsG: 2,
    fatG: 15,
    loggedAt: isoDaysAgo(0, 8, 35),
  },
  {
    id: 'log-3',
    foodId: 'food-chicken',
    name: 'Grilled Chicken Breast (150g)',
    meal: 'Lunch',
    servings: 1.5,
    caloriesPerServing: 248,
    proteinPerServing: 46,
    carbsPerServing: 0,
    fatPerServing: 5,
    calories: 372,
    proteinG: 69,
    carbsG: 0,
    fatG: 8,
    loggedAt: isoDaysAgo(0, 13, 15),
  },
  {
    id: 'log-4',
    foodId: 'food-rice',
    name: 'Steamed White Rice (1 cup)',
    meal: 'Lunch',
    servings: 1,
    caloriesPerServing: 205,
    proteinPerServing: 4,
    carbsPerServing: 45,
    fatPerServing: 1,
    calories: 205,
    proteinG: 4,
    carbsG: 45,
    fatG: 1,
    loggedAt: isoDaysAgo(0, 13, 15),
  },
  {
    id: 'log-5',
    foodId: 'food-whey',
    name: 'Whey Protein Shake (1 scoop)',
    meal: 'Snack',
    servings: 1,
    caloriesPerServing: 120,
    proteinPerServing: 24,
    carbsPerServing: 3,
    fatPerServing: 2,
    calories: 120,
    proteinG: 24,
    carbsG: 3,
    fatG: 2,
    loggedAt: isoDaysAgo(0, 16, 45),
  },
  {
    id: 'log-6',
    foodId: 'food-banana',
    name: 'Banana (1 medium)',
    meal: 'Snack',
    servings: 1,
    caloriesPerServing: 105,
    proteinPerServing: 1,
    carbsPerServing: 27,
    fatPerServing: 0,
    calories: 105,
    proteinG: 1,
    carbsG: 27,
    fatG: 0,
    loggedAt: isoDaysAgo(0, 16, 45),
  },
];

export const INITIAL_APP_FEEDBACK: AppFeedbackEntry[] = [
  {
    id: 'app-fb-1',
    category: 'Coach',
    rating: 5,
    title: 'Bench press cues helped hit a new PR',
    message: 'Keeping elbows at 45° and leg drive felt super stable today.',
    createdAt: isoDaysAgo(2, 19, 10),
    status: 'Reviewed',
    coachReply: 'Great work! Let us add 2.5 kg next Push Day.',
  },
  {
    id: 'app-fb-2',
    category: 'Equipment',
    rating: 4,
    title: 'Cable pulley #2 needs slight lubrication',
    message: 'Feels slightly stiff around 35 kg during face pulls.',
    createdAt: isoDaysAgo(5, 18, 20),
    status: 'Resolved',
    coachReply: 'Maintenance greased cable stack #2 this morning.',
  },
];

export const HISTORICAL_MONTHLY_ATTENDANCE: {
  monthKey: string;
  label: string;
  visits: number;
}[] = [
  { monthKey: '2026-08', label: 'Aug', visits: 14 },
  { monthKey: '2026-09', label: 'Sep', visits: 17 },
  { monthKey: '2026-10', label: 'Oct', visits: 19 },
  { monthKey: '2026-11', label: 'Nov', visits: 18 },
  { monthKey: '2026-12', label: 'Dec', visits: 21 },
];



