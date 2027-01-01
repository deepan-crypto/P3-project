import { create } from 'zustand';

import {
  INITIAL_APP_FEEDBACK,
  INITIAL_ATTENDANCE,
  INITIAL_DIET_PLANS,
  INITIAL_EXERCISES,
  INITIAL_FOOD_CATALOG,
  INITIAL_FOOD_LOG,
  INITIAL_MEMBERSHIP,
  INITIAL_ROUTINES,
  INITIAL_SESSIONS,
} from '@/data/mockData';
import {
  ActiveWorkoutState,
  AppFeedbackCategory,
  AppFeedbackEntry,
  AttendanceRecord,
  DietPlan,
  Exercise,
  FoodItem,
  LoggedFoodEntry,
  MealSlot,
  MembershipFeeInfo,
  PRRecord,
  RestDurationOption,
  RestTimerState,
  WeightUnit,
  WorkoutExercise,
  WorkoutRoutine,
  WorkoutSession,
  WorkoutSet,
  WorkoutSummary,
} from '@/types/workout';
import {
  computeSessionVolumeKg,
  countCompletedSets,
  estimate1RMKg,
  getLatestExerciseHistory,
  toLocalDateKey,
} from '@/utils/units';

let idCounter = 1000;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

function cloneSet(set: WorkoutSet, completed = false): WorkoutSet {
  return {
    id: nextId('set'),
    weightKg: set.weightKg,
    reps: set.reps,
    completed,
    isWarmup: set.isWarmup,
  };
}

function findHistoricalMax(
  sessions: WorkoutSession[],
  exerciseId: string
): { maxWeightKg: number; max1RMKg: number } {
  let maxWeightKg = 0;
  let max1RMKg = 0;

  for (const session of sessions) {
    for (const ex of session.exercises) {
      if (ex.exerciseId !== exerciseId) continue;
      for (const s of ex.sets) {
        if (!s.completed || s.isWarmup) continue;
        if (s.weightKg > maxWeightKg) {
          maxWeightKg = s.weightKg;
        }
        const est = estimate1RMKg(s.weightKg, s.reps);
        if (est > max1RMKg) {
          max1RMKg = est;
        }
      }
    }
  }

  return { maxWeightKg, max1RMKg };
}

interface WorkoutStoreState {
  exercises: Exercise[];
  routines: WorkoutRoutine[];
  sessions: WorkoutSession[];
  activeWorkout: ActiveWorkoutState | null;
  restTimer: RestTimerState;
  unit: WeightUnit;
  defaultRestSeconds: RestDurationOption;
  lastSummary: WorkoutSummary | null;
  membership: MembershipFeeInfo;
  attendance: AttendanceRecord[];
  dietPlans: DietPlan[];
  activeDietPlanId: string;
  foodCatalog: FoodItem[];
  foodLog: LoggedFoodEntry[];
  feedbackEntries: AppFeedbackEntry[];

  // Workout lifecycle
  startWorkoutFromRoutine: (routineId: string) => void;
  startEmptyWorkout: () => void;
  discardWorkout: () => void;
  finishWorkout: () => WorkoutSummary | null;
  clearLastSummary: () => void;

  // Active workout mutations
  toggleSetCompleted: (exerciseId: string, setId: string) => boolean;
  updateSet: (
    exerciseId: string,
    setId: string,
    patch: Partial<Pick<WorkoutSet, 'weightKg' | 'reps' | 'isWarmup'>>
  ) => void;
  addSet: (exerciseId: string) => void;
  deleteSet: (exerciseId: string, setId: string) => void;
  addExerciseToWorkout: (exerciseId: string) => void;
  removeExerciseFromWorkout: (exerciseId: string) => void;
  setExerciseRestSeconds: (exerciseId: string, seconds: number) => void;

  // Rest timer
  startRestTimer: (seconds: number, exerciseId?: string | null) => void;
  adjustRestTimer: (deltaSeconds: number) => void;
  setRestTimerDuration: (seconds: number) => void;
  tickRestTimer: () => void;
  skipRestTimer: () => void;

  // Routines CRUD
  createRoutine: (routine: Omit<WorkoutRoutine, 'id'>) => WorkoutRoutine;
  updateRoutine: (routine: WorkoutRoutine) => void;
  deleteRoutine: (routineId: string) => void;

  // Settings
  setUnit: (unit: WeightUnit) => void;
  toggleUnit: () => void;
  setDefaultRestSeconds: (seconds: RestDurationOption) => void;

  // Profile: Membership Fees & Attendance
  markFeePaid: (method?: string) => void;
  markFeeUnpaid: () => void;
  toggleFeeReminder: () => void;
  toggleAttendanceDay: (dateKey: string) => void;
  checkInToday: () => void;

  // Diet & Food Calorie Calculator
  setActiveDietPlan: (planId: string) => void;
  addFoodToLog: (input: {
    foodId?: string;
    name: string;
    meal: MealSlot;
    servings: number;
    caloriesPerServing: number;
    proteinPerServing: number;
    carbsPerServing: number;
    fatPerServing: number;
  }) => void;
  updateFoodServings: (entryId: string, delta: number) => void;
  removeFoodEntry: (entryId: string) => void;

  // Feedback
  submitFeedback: (input: {
    category: AppFeedbackCategory;
    rating: number;
    title: string;
    message: string;
  }) => void;
}

const INITIAL_REST_TIMER: RestTimerState = {
  active: false,
  exerciseId: null,
  totalSeconds: 90,
  remainingSeconds: 0,
  endsAtMs: null,
};

export const useWorkoutStore = create<WorkoutStoreState>((set, get) => ({
  exercises: INITIAL_EXERCISES,
  routines: INITIAL_ROUTINES,
  sessions: INITIAL_SESSIONS,
  activeWorkout: null,
  restTimer: INITIAL_REST_TIMER,
  unit: 'kg',
  defaultRestSeconds: 90,
  lastSummary: null,
  membership: INITIAL_MEMBERSHIP,
  attendance: INITIAL_ATTENDANCE,
  dietPlans: INITIAL_DIET_PLANS,
  activeDietPlanId: INITIAL_DIET_PLANS[0].id,
  foodCatalog: INITIAL_FOOD_CATALOG,
  foodLog: INITIAL_FOOD_LOG,
  feedbackEntries: INITIAL_APP_FEEDBACK,

  startWorkoutFromRoutine: (routineId) => {
    const { routines, sessions } = get();
    const routine = routines.find((r) => r.id === routineId);
    if (!routine) return;

    const exercises: WorkoutExercise[] = routine.exercises.map((item) => {
      const historySets = getLatestExerciseHistory(sessions, item.exerciseId);
      const sets: WorkoutSet[] = item.sets.map((templateSet, index) => {
        const hist = historySets?.[index] ?? historySets?.[historySets.length - 1];
        return {
          id: nextId('set'),
          weightKg: hist ? hist.weightKg : templateSet.weightKg,
          reps: hist ? hist.reps : templateSet.reps,
          completed: false,
          isWarmup: templateSet.isWarmup,
        };
      });

      return {
        exerciseId: item.exerciseId,
        restSeconds: item.restSeconds,
        sets,
      };
    });

    set({
      activeWorkout: {
        id: nextId('active'),
        routineId: routine.id,
        routineName: routine.name,
        startedAt: new Date().toISOString(),
        exercises,
      },
      restTimer: INITIAL_REST_TIMER,
      lastSummary: null,
    });
  },

  startEmptyWorkout: () => {
    set({
      activeWorkout: {
        id: nextId('active'),
        routineName: 'Freestyle Workout',
        startedAt: new Date().toISOString(),
        exercises: [],
      },
      restTimer: INITIAL_REST_TIMER,
      lastSummary: null,
    });
  },

  discardWorkout: () => {
    set({
      activeWorkout: null,
      restTimer: INITIAL_REST_TIMER,
    });
  },

  finishWorkout: () => {
    const { activeWorkout, sessions, exercises } = get();
    if (!activeWorkout) return null;

    const startedMs = new Date(activeWorkout.startedAt).getTime();
    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - startedMs) / 1000)
    );

    const prs: PRRecord[] = [];

    const finalizedExercises: WorkoutExercise[] = activeWorkout.exercises
      .map((item): WorkoutExercise | null => {
        const completedSets = item.sets.filter((s) => s.completed);
        if (completedSets.length === 0) return null;

        const { maxWeightKg, max1RMKg } = findHistoricalMax(
          sessions,
          item.exerciseId
        );
        const exerciseName =
          exercises.find((e) => e.id === item.exerciseId)?.name ?? 'Exercise';

        let bestSessionWeight = maxWeightKg;
        let bestSession1RM = max1RMKg;
        let recordedPRForExercise = false;

        const taggedSets = completedSets.map((s) => {
          if (s.isWarmup || s.weightKg <= 0) return { ...s, isPR: false };

          const est1RM = estimate1RMKg(s.weightKg, s.reps);
          const beatWeight = s.weightKg > bestSessionWeight;
          const beat1RM = est1RM > bestSession1RM;

          if (beatWeight || beat1RM) {
            if (beatWeight) bestSessionWeight = s.weightKg;
            if (beat1RM) bestSession1RM = est1RM;

            if (!recordedPRForExercise && maxWeightKg > 0) {
              recordedPRForExercise = true;
              prs.push({
                exerciseId: item.exerciseId,
                exerciseName,
                weightKg: s.weightKg,
                reps: s.reps,
                estimated1RMKg: est1RM,
                kind: beatWeight ? 'weight' : '1rm',
              });
            }
            return { ...s, isPR: maxWeightKg > 0 };
          }
          return { ...s, isPR: false };
        });

        return {
          ...item,
          sets: taggedSets,
        };
      })
      .filter((item): item is WorkoutExercise => item !== null);

    const totalVolumeKg = computeSessionVolumeKg(finalizedExercises);
    const completedSetsCount = countCompletedSets(finalizedExercises);

    const session: WorkoutSession = {
      id: nextId('sess'),
      routineName: activeWorkout.routineName,
      startedAt: activeWorkout.startedAt,
      durationSeconds,
      totalVolumeKg,
      exercises: finalizedExercises,
    };

    const summary: WorkoutSummary = {
      session,
      completedSets: completedSetsCount,
      prs,
    };

    set((state) => {
      const todayKey = toLocalDateKey(session.startedAt);
      const hasToday = state.attendance.some((a) => a.dateKey === todayKey);
      const nextAttendance =
        completedSetsCount > 0 && !hasToday
          ? [
              { dateKey: todayKey, note: session.routineName },
              ...state.attendance,
            ].sort((a, b) => b.dateKey.localeCompare(a.dateKey))
          : state.attendance;

      return {
        sessions:
          completedSetsCount > 0 ? [session, ...state.sessions] : state.sessions,
        attendance: nextAttendance,
        activeWorkout: null,
        restTimer: INITIAL_REST_TIMER,
        lastSummary: summary,
      };
    });

    return summary;
  },

  clearLastSummary: () => {
    set({ lastSummary: null });
  },

  toggleSetCompleted: (exerciseId, setId) => {
    const { activeWorkout, sessions, defaultRestSeconds } = get();
    if (!activeWorkout) return false;

    const { maxWeightKg, max1RMKg } = findHistoricalMax(sessions, exerciseId);
    let becameCompleted = false;
    let targetRestSeconds: number = defaultRestSeconds;

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.exerciseId !== exerciseId) return ex;
      targetRestSeconds = ex.restSeconds || defaultRestSeconds;

      return {
        ...ex,
        sets: ex.sets.map((s) => {
          if (s.id !== setId) return s;
          becameCompleted = !s.completed;
          const est1RM = estimate1RMKg(s.weightKg, s.reps);
          const isPR =
            becameCompleted &&
            !s.isWarmup &&
            maxWeightKg > 0 &&
            s.weightKg > 0 &&
            (s.weightKg > maxWeightKg || est1RM > max1RMKg);

          return {
            ...s,
            completed: becameCompleted,
            isPR,
          };
        }),
      };
    });

    set({
      activeWorkout: {
        ...activeWorkout,
        exercises: nextExercises,
      },
    });

    if (becameCompleted) {
      get().startRestTimer(targetRestSeconds, exerciseId);
    }

    return becameCompleted;
  },

  updateSet: (exerciseId, setId, patch) => {
    const { activeWorkout, sessions } = get();
    if (!activeWorkout) return;

    const { maxWeightKg, max1RMKg } = findHistoricalMax(sessions, exerciseId);

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.exerciseId !== exerciseId) return ex;
      return {
        ...ex,
        sets: ex.sets.map((s) => {
          if (s.id !== setId) return s;
          const updated: WorkoutSet = {
            ...s,
            ...patch,
          };
          if (updated.completed && !updated.isWarmup && maxWeightKg > 0) {
            const est = estimate1RMKg(updated.weightKg, updated.reps);
            updated.isPR =
              updated.weightKg > 0 &&
              (updated.weightKg > maxWeightKg || est > max1RMKg);
          } else if (!updated.completed || updated.isWarmup) {
            updated.isPR = false;
          }
          return updated;
        }),
      };
    });

    set({
      activeWorkout: {
        ...activeWorkout,
        exercises: nextExercises,
      },
    });
  },

  addSet: (exerciseId) => {
    const { activeWorkout } = get();
    if (!activeWorkout) return;

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.exerciseId !== exerciseId) return ex;
      const lastSet = ex.sets[ex.sets.length - 1];
      const newSet: WorkoutSet = lastSet
        ? cloneSet({ ...lastSet, isWarmup: false }, false)
        : {
            id: nextId('set'),
            weightKg: 20,
            reps: 10,
            completed: false,
          };
      return {
        ...ex,
        sets: [...ex.sets, newSet],
      };
    });

    set({
      activeWorkout: {
        ...activeWorkout,
        exercises: nextExercises,
      },
    });
  },

  deleteSet: (exerciseId, setId) => {
    const { activeWorkout } = get();
    if (!activeWorkout) return;

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.exerciseId !== exerciseId) return ex;
      return {
        ...ex,
        sets: ex.sets.filter((s) => s.id !== setId),
      };
    });

    set({
      activeWorkout: {
        ...activeWorkout,
        exercises: nextExercises,
      },
    });
  },

  addExerciseToWorkout: (exerciseId) => {
    const { activeWorkout, sessions, defaultRestSeconds } = get();
    if (!activeWorkout) return;
    if (activeWorkout.exercises.some((e) => e.exerciseId === exerciseId)) {
      return;
    }

    const historySets = getLatestExerciseHistory(sessions, exerciseId);
    const sets: WorkoutSet[] = historySets
      ? historySets.slice(0, 3).map((s) => cloneSet({ ...s, isWarmup: false }, false))
      : [
          { id: nextId('set'), weightKg: 20, reps: 10, completed: false },
          { id: nextId('set'), weightKg: 20, reps: 10, completed: false },
          { id: nextId('set'), weightKg: 20, reps: 10, completed: false },
        ];

    set({
      activeWorkout: {
        ...activeWorkout,
        exercises: [
          ...activeWorkout.exercises,
          {
            exerciseId,
            sets,
            restSeconds: defaultRestSeconds,
          },
        ],
      },
    });
  },

  removeExerciseFromWorkout: (exerciseId) => {
    const { activeWorkout } = get();
    if (!activeWorkout) return;

    set({
      activeWorkout: {
        ...activeWorkout,
        exercises: activeWorkout.exercises.filter(
          (e) => e.exerciseId !== exerciseId
        ),
      },
    });
  },

  setExerciseRestSeconds: (exerciseId, seconds) => {
    const { activeWorkout } = get();
    if (!activeWorkout) return;

    set({
      activeWorkout: {
        ...activeWorkout,
        exercises: activeWorkout.exercises.map((e) =>
          e.exerciseId === exerciseId ? { ...e, restSeconds: seconds } : e
        ),
      },
    });
  },

  startRestTimer: (seconds, exerciseId = null) => {
    const clamped = Math.max(15, seconds);
    const endsAtMs = Date.now() + clamped * 1000;
    set({
      restTimer: {
        active: true,
        exerciseId,
        totalSeconds: clamped,
        remainingSeconds: clamped,
        endsAtMs,
      },
    });
  },

  adjustRestTimer: (deltaSeconds) => {
    const { restTimer } = get();
    if (!restTimer.active || !restTimer.endsAtMs) return;

    const currentRemaining = Math.max(
      0,
      Math.ceil((restTimer.endsAtMs - Date.now()) / 1000)
    );
    const nextRemaining = Math.max(5, currentRemaining + deltaSeconds);
    const nextTotal = Math.max(restTimer.totalSeconds, nextRemaining);

    set({
      restTimer: {
        ...restTimer,
        totalSeconds: nextTotal,
        remainingSeconds: nextRemaining,
        endsAtMs: Date.now() + nextRemaining * 1000,
      },
    });
  },

  setRestTimerDuration: (seconds) => {
    const { restTimer } = get();
    const clamped = Math.max(15, seconds);
    set({
      restTimer: {
        ...restTimer,
        active: true,
        totalSeconds: clamped,
        remainingSeconds: clamped,
        endsAtMs: Date.now() + clamped * 1000,
      },
    });
  },

  tickRestTimer: () => {
    const { restTimer } = get();
    if (!restTimer.active || !restTimer.endsAtMs) return;

    const remaining = Math.ceil((restTimer.endsAtMs - Date.now()) / 1000);
    if (remaining <= 0) {
      set({ restTimer: INITIAL_REST_TIMER });
      return;
    }

    if (remaining !== restTimer.remainingSeconds) {
      set({
        restTimer: {
          ...restTimer,
          remainingSeconds: remaining,
        },
      });
    }
  },

  skipRestTimer: () => {
    set({ restTimer: INITIAL_REST_TIMER });
  },

  createRoutine: (routineInput) => {
    const created: WorkoutRoutine = {
      ...routineInput,
      id: nextId('routine'),
    };
    set((state) => ({
      routines: [created, ...state.routines],
    }));
    return created;
  },

  updateRoutine: (routine) => {
    set((state) => ({
      routines: state.routines.map((r) => (r.id === routine.id ? routine : r)),
    }));
  },

  deleteRoutine: (routineId) => {
    set((state) => ({
      routines: state.routines.filter((r) => r.id !== routineId),
    }));
  },

  setUnit: (unit) => set({ unit }),

  toggleUnit: () =>
    set((state) => ({ unit: state.unit === 'kg' ? 'lb' : 'kg' })),

  setDefaultRestSeconds: (defaultRestSeconds) => set({ defaultRestSeconds }),

  markFeePaid: (method = 'UPI / Card') =>
    set((state) => {
      const now = new Date();
      const nextDue = new Date(now);
      nextDue.setMonth(nextDue.getMonth() + 1);
      const monthLabel = now.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      });

      return {
        membership: {
          ...state.membership,
          isPaid: true,
          lastPaidAt: now.toISOString(),
          dueDate: nextDue.toISOString(),
          paymentHistory: [
            {
              id: nextId('pay'),
              monthLabel,
              amount: state.membership.monthlyAmount,
              paidAt: now.toISOString(),
              method,
            },
            ...state.membership.paymentHistory,
          ],
        },
      };
    }),

  markFeeUnpaid: () =>
    set((state) => {
      const due = new Date();
      due.setDate(due.getDate() - 1);
      return {
        membership: {
          ...state.membership,
          isPaid: false,
          dueDate: due.toISOString(),
        },
      };
    }),

  toggleFeeReminder: () =>
    set((state) => ({
      membership: {
        ...state.membership,
        reminderEnabled: !state.membership.reminderEnabled,
      },
    })),

  toggleAttendanceDay: (dateKey) =>
    set((state) => {
      const exists = state.attendance.some((a) => a.dateKey === dateKey);
      if (exists) {
        return {
          attendance: state.attendance.filter((a) => a.dateKey !== dateKey),
        };
      }
      return {
        attendance: [
          { dateKey, note: 'Gym Check-in' },
          ...state.attendance,
        ].sort((a, b) => b.dateKey.localeCompare(a.dateKey)),
      };
    }),

  checkInToday: () =>
    set((state) => {
      const todayKey = toLocalDateKey(new Date());
      if (state.attendance.some((a) => a.dateKey === todayKey)) {
        return state;
      }
      return {
        attendance: [
          { dateKey: todayKey, note: 'Gym Check-in' },
          ...state.attendance,
        ].sort((a, b) => b.dateKey.localeCompare(a.dateKey)),
      };
    }),

  setActiveDietPlan: (planId) => set({ activeDietPlanId: planId }),

  addFoodToLog: (input) =>
    set((state) => {
      const servings = Math.max(0.5, Math.round(input.servings * 2) / 2);
      const entry: LoggedFoodEntry = {
        id: nextId('log'),
        foodId: input.foodId,
        name: input.name.trim(),
        meal: input.meal,
        servings,
        caloriesPerServing: input.caloriesPerServing,
        proteinPerServing: input.proteinPerServing,
        carbsPerServing: input.carbsPerServing,
        fatPerServing: input.fatPerServing,
        calories: Math.round(input.caloriesPerServing * servings),
        proteinG: Math.round(input.proteinPerServing * servings),
        carbsG: Math.round(input.carbsPerServing * servings),
        fatG: Math.round(input.fatPerServing * servings),
        loggedAt: new Date().toISOString(),
      };
      return {
        foodLog: [entry, ...state.foodLog],
      };
    }),

  updateFoodServings: (entryId, delta) =>
    set((state) => ({
      foodLog: state.foodLog
        .map((entry) => {
          if (entry.id !== entryId) return entry;
          const nextServings = Math.round((entry.servings + delta) * 2) / 2;
          if (nextServings <= 0) return null;
          return {
            ...entry,
            servings: nextServings,
            calories: Math.round(entry.caloriesPerServing * nextServings),
            proteinG: Math.round(entry.proteinPerServing * nextServings),
            carbsG: Math.round(entry.carbsPerServing * nextServings),
            fatG: Math.round(entry.fatPerServing * nextServings),
          };
        })
        .filter((e): e is LoggedFoodEntry => e !== null),
    })),

  removeFoodEntry: (entryId) =>
    set((state) => ({
      foodLog: state.foodLog.filter((entry) => entry.id !== entryId),
    })),

  submitFeedback: (input) =>
    set((state) => ({
      feedbackEntries: [
        {
          id: nextId('fb'),
          category: input.category,
          rating: input.rating,
          title: input.title.trim(),
          message: input.message.trim(),
          createdAt: new Date().toISOString(),
          status: 'Sent',
        },
        ...state.feedbackEntries,
      ],
    })),
}));
