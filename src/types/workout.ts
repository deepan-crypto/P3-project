export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Arms'
  | 'Core';

export type Equipment =
  | 'Barbell'
  | 'Dumbbell'
  | 'Machine'
  | 'Cable'
  | 'Bodyweight';

export type WeightUnit = 'kg' | 'lb';

export type RestDurationOption = 60 | 90 | 120;

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  cues: string[];
}

export interface WorkoutSet {
  id: string;
  weightKg: number;
  reps: number;
  completed: boolean;
  isWarmup?: boolean;
  isPR?: boolean;
}

export interface WorkoutExercise {
  exerciseId: string;
  sets: WorkoutSet[];
  restSeconds: number;
}

export interface WorkoutRoutine {
  id: string;
  name: string;
  estimatedMinutes: number;
  exercises: WorkoutExercise[];
}

export interface WorkoutSession {
  id: string;
  routineName: string;
  startedAt: string;
  durationSeconds: number;
  totalVolumeKg: number;
  exercises: WorkoutExercise[];
}

export interface ActiveWorkoutState {
  id: string;
  routineId?: string;
  routineName: string;
  startedAt: string;
  exercises: WorkoutExercise[];
}

export interface RestTimerState {
  active: boolean;
  exerciseId: string | null;
  totalSeconds: number;
  remainingSeconds: number;
  endsAtMs: number | null;
}

export interface PRRecord {
  exerciseId: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  estimated1RMKg: number;
  kind: 'weight' | '1rm';
}

export interface WorkoutSummary {
  session: WorkoutSession;
  completedSets: number;
  prs: PRRecord[];
}

export interface FeePaymentRecord {
  id: string;
  monthLabel: string;
  amount: number;
  paidAt: string;
  method: string;
}

export interface MembershipFeeInfo {
  memberName: string;
  planName: string;
  currencySymbol: string;
  monthlyAmount: number;
  dueDate: string;
  isPaid: boolean;
  lastPaidAt: string | null;
  reminderEnabled: boolean;
  paymentHistory: FeePaymentRecord[];
}

export interface AttendanceRecord {
  dateKey: string;
  note: string;
}

export type MealSlot = 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';

export type FoodCategory = 'Protein' | 'Carbs' | 'Fats' | 'Meal';

export interface FoodItem {
  id: string;
  name: string;
  servingLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  category: FoodCategory;
}

export interface LoggedFoodEntry {
  id: string;
  foodId?: string;
  name: string;
  meal: MealSlot;
  servings: number;
  caloriesPerServing: number;
  proteinPerServing: number;
  carbsPerServing: number;
  fatPerServing: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  loggedAt: string;
}

export interface DietPlanMeal {
  meal: MealSlot;
  title: string;
  targetCalories: number;
  suggestedFoods: string[];
}

export interface DietPlan {
  id: string;
  name: string;
  goalLabel: string;
  dailyCalorieTarget: number;
  proteinTargetG: number;
  carbsTargetG: number;
  fatTargetG: number;
  meals: DietPlanMeal[];
}

export type AppFeedbackCategory = 'Workout' | 'Equipment' | 'Coach' | 'Facility';

export interface AppFeedbackEntry {
  id: string;
  category: AppFeedbackCategory;
  rating: number;
  title: string;
  message: string;
  createdAt: string;
  status: 'Sent' | 'Reviewed' | 'Resolved';
  coachReply?: string;
}



