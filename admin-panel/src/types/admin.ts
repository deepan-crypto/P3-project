export type GoalCategory =
  | 'Fat Loss'
  | 'Lean Muscle Gain'
  | 'Strength & PRs'
  | 'Rehab & Mobility';

export type InjurySeverity = 'Mild' | 'Moderate' | 'High';

export type InjuryArea =
  | 'Shoulder'
  | 'Lower Back'
  | 'Knee'
  | 'Wrist'
  | 'Ankle'
  | 'Elbow';

export interface MemberInjury {
  id: string;
  area: InjuryArea;
  title: string;
  severity: InjurySeverity;
  reportedAt: string;
  avoidExercises: string[];
  coachNote: string;
}

export interface RoutineExercise {
  name: string;
  setsReps: string;
  stressAreas: InjuryArea[];
}

export interface RoutineTemplate {
  id: string;
  name: string;
  focus: string;
  estimatedMinutes: number;
  exercises: RoutineExercise[];
}

export interface MemberGoal {
  category: GoalCategory;
  targetSummary: string;
  currentWeightKg: number;
  targetWeightKg: number;
  dailyCalories: number;
  progressPct: number;
  coachNotes: string;
}

export interface MemberRecord {
  id: string;
  name: string;
  initials: string;
  phone: string;
  planName: string;
  joinedDate: string;
  feePaid: boolean;
  monthlyFee: number;
  feeDueLabel: string;
  attendanceThisMonth: number;
  attendanceTotalDays: number;
  attendanceRatePct: number;
  weekDots: boolean[]; // 7 days M-S
  lastCheckIn: string;
  goal: MemberGoal;
  injuries: MemberInjury[];
  assignedWorkoutId: string;
  safeWorkoutId: string;
  customExercises: string[];
  assignedDietName: string;
  remindedAt?: string;
}

export type FeedbackCategory = 'Workout' | 'Equipment' | 'Coach' | 'Facility';

export type FeedbackStatus = 'New' | 'Reviewed' | 'Resolved';

export interface FeedbackItem {
  id: string;
  memberId?: string;
  memberName: string;
  memberInitials: string;
  category: FeedbackCategory;
  rating: number;
  title: string;
  message: string;
  createdAt: string;
  status: FeedbackStatus;
  reply?: string;
}

export interface AttendanceBarPoint {
  label: string;
  subLabel: string;
  checkIns: number;
  ratePct: number;
  isPeak?: boolean;
}

