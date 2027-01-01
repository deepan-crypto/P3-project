import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  ZoomIn,
  useReducedMotion,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import {
  BellRing,
  ChevronRight,
  Dumbbell,
  Play,
  Plus,
  Utensils,
  Zap,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { SessionDetailSheet } from '@/components/workout/SessionDetailSheet';
import { useWorkoutStore } from '@/store/useWorkoutStore';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  tabularNums,
} from '@/theme/tokens';
import { WorkoutSession } from '@/types/workout';
import { hapticSelection } from '@/utils/haptics';
import {
  countCompletedSets,
  formatDurationMinutes,
  formatSessionDate,
  formatVolume,
  getCurrentWeekDays,
  toLocalDateKey,
} from '@/utils/units';

export default function HomeScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const routines = useWorkoutStore((s) => s.routines);
  const exercises = useWorkoutStore((s) => s.exercises);
  const sessions = useWorkoutStore((s) => s.sessions);
  const activeWorkout = useWorkoutStore((s) => s.activeWorkout);
  const membership = useWorkoutStore((s) => s.membership);
  const dietPlans = useWorkoutStore((s) => s.dietPlans);
  const activeDietPlanId = useWorkoutStore((s) => s.activeDietPlanId);
  const foodLog = useWorkoutStore((s) => s.foodLog);
  const unit = useWorkoutStore((s) => s.unit);
  const toggleUnit = useWorkoutStore((s) => s.toggleUnit);
  const startWorkoutFromRoutine = useWorkoutStore(
    (s) => s.startWorkoutFromRoutine
  );
  const startEmptyWorkout = useWorkoutStore((s) => s.startEmptyWorkout);

  const [selectedSession, setSelectedSession] = useState<WorkoutSession | null>(
    null
  );

  const todayRoutine = useMemo(() => {
    return (
      routines.find((r) => r.name.toLowerCase().includes('push')) ?? routines[0]
    );
  }, [routines]);

  const todayMuscleSummary = useMemo(() => {
    if (!todayRoutine) return '';
    const groups = new Set<string>();
    for (const item of todayRoutine.exercises) {
      const ex = exercises.find((e) => e.id === item.exerciseId);
      if (ex) groups.add(ex.muscleGroup);
    }
    return Array.from(groups).slice(0, 3).join(', ');
  }, [todayRoutine, exercises]);

  const weekStats = useMemo(() => {
    const days = getCurrentWeekDays();
    const sessionDayKeys = new Set(
      sessions.map((s) => toLocalDateKey(s.startedAt))
    );
    const weekKeySet = new Set(days.map((d) => d.key));

    let workoutsThisWeek = 0;
    let volumeThisWeekKg = 0;
    let durationSecondsThisWeek = 0;

    for (const s of sessions) {
      const key = toLocalDateKey(s.startedAt);
      if (weekKeySet.has(key)) {
        workoutsThisWeek += 1;
        volumeThisWeekKg += s.totalVolumeKg;
        durationSecondsThisWeek += s.durationSeconds;
      }
    }

    return {
      days: days.map((d) => ({
        ...d,
        completed: sessionDayKeys.has(d.key),
      })),
      workoutsThisWeek,
      volumeThisWeekKg,
      minutesThisWeek: Math.round(durationSecondsThisWeek / 60),
    };
  }, [sessions]);

  const recentSessions = useMemo(() => sessions.slice(0, 3), [sessions]);

  const dietSummary = useMemo(() => {
    const plan =
      dietPlans.find((p) => p.id === activeDietPlanId) ?? dietPlans[0];
    let calories = 0;
    let protein = 0;
    for (const item of foodLog) {
      calories += item.calories;
      protein += item.proteinG;
    }
    return {
      planName: plan?.name ?? 'Diet Plan',
      target: plan?.dailyCalorieTarget ?? 2400,
      calories,
      protein,
    };
  }, [dietPlans, activeDietPlanId, foodLog]);

  const handleStartTodayRoutine = () => {
    if (!todayRoutine) return;
    startWorkoutFromRoutine(todayRoutine.id);
    router.push('/workout/active');
  };

  const handleStartEmpty = () => {
    startEmptyWorkout();
    router.push('/workout/active');
  };

  const handleOpenSession = (session: WorkoutSession) => {
    hapticSelection();
    setSelectedSession(session);
  };

  const volumeWeekDisplay = Math.round(
    unit === 'kg'
      ? weekStats.volumeThisWeekKg
      : weekStats.volumeThisWeekKg * 2.20462262185
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topHeader}>
          <Text style={styles.screenTitle}>Today</Text>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`Switch unit from ${unit}`}
            onPress={toggleUnit}
            haptic="selection"
            style={styles.unitPill}
          >
            <Text
              style={[
                styles.unitOption,
                unit === 'kg' && styles.unitOptionActive,
              ]}
            >
              kg
            </Text>
            <Text style={styles.unitSlash}>/</Text>
            <Text
              style={[
                styles.unitOption,
                unit === 'lb' && styles.unitOptionActive,
              ]}
            >
              lb
            </Text>
          </PressableScale>
        </View>

        {!membership.isPaid && membership.reminderEnabled ? (
          <Card
            onPress={() => router.push('/(tabs)/profile')}
            style={styles.feeReminderBanner}
          >
            <View style={styles.feeReminderRow}>
              <BellRing size={17} color={colors.alert} />
              <Text style={styles.feeReminderText} numberOfLines={1}>
                Gym fee unpaid ({membership.currencySymbol}
                {membership.monthlyAmount}) · Tap to view
              </Text>
              <ChevronRight size={16} color={colors.alert} />
            </View>
          </Card>
        ) : null}

        {activeWorkout ? (
          <Card accentBorder elevated style={styles.resumeCard}>
            <View style={styles.resumeRow}>
              <View style={styles.resumeTextWrap}>
                <Text style={styles.resumeKicker}>WORKOUT IN PROGRESS</Text>
                <Text style={styles.resumeTitle}>
                  {activeWorkout.routineName}
                </Text>
              </View>
              <Button
                title="Resume"
                size="md"
                onPress={() => router.push('/workout/active')}
              />
            </View>
          </Card>
        ) : null}

        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(240).delay(30)
          }
        >
          <Card style={styles.streakCard}>
            <Text style={styles.sectionLabel}>STREAK</Text>
            <View style={styles.dotsRow}>
              {weekStats.days.map((day, idx) => (
                <View key={day.key} style={styles.dotCol}>
                  <Text style={styles.dayLetter}>{day.shortLabel}</Text>
                  <Animated.View
                    entering={
                      reducedMotion || !day.completed
                        ? undefined
                        : ZoomIn.delay(80 + idx * 45)
                            .springify()
                            .damping(14)
                    }
                    style={[
                      styles.dot,
                      day.completed && styles.dotCompleted,
                      day.isToday && !day.completed && styles.dotToday,
                    ]}
                  />
                </View>
              ))}
            </View>
            <Text style={styles.streakSubtext}>
              {weekStats.workoutsThisWeek === 0
                ? 'Ready for your first session this week'
                : `${weekStats.workoutsThisWeek} ${weekStats.workoutsThisWeek === 1 ? 'workout' : 'workouts'} completed this week`}
            </Text>
          </Card>
        </Animated.View>

        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(240).delay(90)
          }
          style={styles.miniStatsRow}
        >
          <Card style={styles.miniStatCard}>
            <AnimatedNumber
              value={weekStats.workoutsThisWeek}
              duration={350}
              style={styles.miniValue}
            />
            <Text style={styles.miniLabel}>WORKOUTS</Text>
          </Card>
          <Card style={styles.miniStatCard}>
            <AnimatedNumber
              value={volumeWeekDisplay}
              duration={480}
              formatter={(v) => Math.round(v).toLocaleString('en-US')}
              style={styles.miniValue}
              numberOfLines={1}
            />
            <Text style={styles.miniLabel}>{unit.toUpperCase()}</Text>
          </Card>
          <Card style={styles.miniStatCard}>
            <AnimatedNumber
              value={weekStats.minutesThisWeek}
              duration={420}
              style={styles.miniValue}
            />
            <Text style={styles.miniLabel}>MIN</Text>
          </Card>
        </Animated.View>

        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(240).delay(140)
          }
        >
          <Card style={styles.quickStartCard}>
          <Text style={styles.sectionLabel}>TODAY&apos;S ROUTINE</Text>
          {todayRoutine ? (
            <View style={styles.routineInfo}>
              <Text style={styles.routineTitle}>{todayRoutine.name}</Text>
              <Text style={styles.routineMeta}>
                {todayMuscleSummary} · {todayRoutine.exercises.length} exercises
                · {todayRoutine.estimatedMinutes} min
              </Text>
            </View>
          ) : null}

          <View style={styles.ctaGroup}>
            {todayRoutine ? (
              <Button
                title={`Start Today's Routine: ${todayRoutine.name}`}
                variant="primary"
                fullWidth
                icon={
                  <Play
                    size={16}
                    color={colors.onAccent}
                    fill={colors.onAccent}
                  />
                }
                onPress={handleStartTodayRoutine}
              />
            ) : null}
            <Button
              title="Start Empty Workout"
              variant="secondary"
              fullWidth
              icon={<Plus size={17} color={colors.textPrimary} />}
              onPress={handleStartEmpty}
            />
          </View>
          </Card>
        </Animated.View>

        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(240).delay(165)
          }
        >
          <Card
            onPress={() => router.push('/diet')}
            style={styles.dietBannerCard}
          >
            <View style={styles.dietTopRow}>
              <View style={styles.dietTitleRow}>
                <Utensils size={16} color={colors.accent} />
                <Text style={styles.sectionLabel}>DIET & CALORIES</Text>
              </View>
              <ChevronRight size={16} color={colors.textMuted} />
            </View>
            <View style={styles.dietStatsRow}>
              <Text style={styles.dietCalText}>
                {dietSummary.calories.toLocaleString('en-US')}{' '}
                <Text style={styles.dietCalTarget}>
                  / {dietSummary.target.toLocaleString('en-US')} kcal
                </Text>
              </Text>
              <Text style={styles.dietMeta}>
                {dietSummary.planName} · {dietSummary.protein}g protein
              </Text>
            </View>
          </Card>
        </Animated.View>

        <Animated.View
          entering={
            reducedMotion ? undefined : FadeInDown.duration(240).delay(190)
          }
          style={styles.recentSection}
        >
          <View style={styles.recentHeader}>
            <Text style={styles.sectionLabel}>RECENT SESSIONS</Text>
            <Zap size={14} color={colors.accent} />
          </View>

          {recentSessions.length === 0 ? (
            <Card style={styles.emptyRecent}>
              <Dumbbell size={20} color={colors.textMuted} />
              <Text style={styles.emptyRecentText}>
                Completed workouts will appear here.
              </Text>
            </Card>
          ) : (
            <View style={styles.recentList}>
              {recentSessions.map((session) => {
                const setsCount = countCompletedSets(session.exercises);
                return (
                  <Card
                    key={session.id}
                    onPress={() => handleOpenSession(session)}
                    style={styles.sessionCard}
                  >
                    <View style={styles.sessionRow}>
                      <View style={styles.sessionLeft}>
                        <Text style={styles.sessionTitle}>
                          {session.routineName}
                        </Text>
                        <Text style={styles.sessionMeta}>
                          {formatSessionDate(session.startedAt)} ·{' '}
                          {formatDurationMinutes(session.durationSeconds)} ·{' '}
                          {session.exercises.length} exercises · {setsCount}{' '}
                          sets
                        </Text>
                      </View>
                      <View style={styles.sessionRight}>
                        <Text style={styles.sessionVol}>
                          {formatVolume(session.totalVolumeKg, unit)}
                        </Text>
                        <ChevronRight size={16} color={colors.textMuted} />
                      </View>
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <SessionDetailSheet
        visible={Boolean(selectedSession)}
        session={selectedSession}
        onClose={() => setSelectedSession(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
    gap: layout.cardGap,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  screenTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 30,
    color: colors.textPrimary,
    letterSpacing: -0.6,
  },
  unitPill: {
    minHeight: 38,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  unitOption: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.textMuted,
  },
  unitOptionActive: {
    color: colors.accent,
  },
  unitSlash: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.borderHighlight,
  },
  resumeCard: {
    paddingVertical: spacing.sm,
  },
  resumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  resumeTextWrap: {
    flex: 1,
    gap: 2,
  },
  resumeKicker: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    letterSpacing: 0.9,
    color: colors.accent,
  },
  resumeTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  feeReminderBanner: {
    paddingVertical: 12,
    backgroundColor: colors.alertMuted,
    borderColor: colors.alertBorder,
  },
  feeReminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  feeReminderText: {
    flex: 1,
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.alert,
  },
  streakCard: {
    gap: spacing.sm,
  },
  sectionLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: colors.textMuted,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  dotCol: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  dayLetter: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.textMuted,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  dotCompleted: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  dotToday: {
    borderColor: colors.accentBorder,
  },
  streakSubtext: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    ...tabularNums,
  },
  miniStatsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  miniStatCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    gap: 4,
  },
  miniValue: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 21,
    color: colors.textPrimary,
    ...tabularNums,
  },
  miniLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.textMuted,
  },
  quickStartCard: {
    gap: spacing.md,
  },
  routineInfo: {
    gap: 4,
  },
  routineTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 22,
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  routineMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    ...tabularNums,
  },
  ctaGroup: {
    gap: spacing.xs,
  },
  dietBannerCard: {
    gap: 6,
  },
  dietTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dietTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dietStatsRow: {
    gap: 2,
  },
  dietCalText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 20,
    color: colors.textPrimary,
    ...tabularNums,
  },
  dietCalTarget: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 13,
    color: colors.textMuted,
  },
  dietMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
    ...tabularNums,
  },
  recentSection: {
    gap: spacing.xs,
    marginTop: 2,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  recentList: {
    gap: spacing.xs,
  },
  sessionCard: {
    paddingVertical: 14,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sessionLeft: {
    flex: 1,
    gap: 3,
  },
  sessionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  sessionMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.textMuted,
    ...tabularNums,
  },
  sessionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sessionVol: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.textSecondary,
    ...tabularNums,
  },
  emptyRecent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
  emptyRecentText: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.textMuted,
  },
});
