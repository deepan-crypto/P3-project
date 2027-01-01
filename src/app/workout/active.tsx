import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Dumbbell, Plus } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { ExerciseCard } from '@/components/workout/ExerciseCard';
import { ExercisePickerSheet } from '@/components/workout/ExercisePickerSheet';
import { RestTimerBar } from '@/components/workout/RestTimerBar';
import { WorkoutSummaryModal } from '@/components/workout/WorkoutSummaryModal';
import { useWorkoutStore } from '@/store/useWorkoutStore';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  tabularNums,
} from '@/theme/tokens';
import { WorkoutSummary } from '@/types/workout';
import { confirmAction } from '@/utils/confirm';
import { hapticSelection, hapticSuccess } from '@/utils/haptics';
import {
  countCompletedSets,
  formatDurationHMS,
  formatPrevSetHint,
  getLatestExerciseHistory,
} from '@/utils/units';

const REST_CYCLE = [60, 90, 120] as const;

export default function ActiveWorkoutScreen() {
  const router = useRouter();

  const activeWorkout = useWorkoutStore((s) => s.activeWorkout);
  const exercises = useWorkoutStore((s) => s.exercises);
  const sessions = useWorkoutStore((s) => s.sessions);
  const unit = useWorkoutStore((s) => s.unit);
  const restTimerActive = useWorkoutStore((s) => s.restTimer.active);

  const discardWorkout = useWorkoutStore((s) => s.discardWorkout);
  const finishWorkout = useWorkoutStore((s) => s.finishWorkout);
  const clearLastSummary = useWorkoutStore((s) => s.clearLastSummary);
  const toggleSetCompleted = useWorkoutStore((s) => s.toggleSetCompleted);
  const updateSet = useWorkoutStore((s) => s.updateSet);
  const addSet = useWorkoutStore((s) => s.addSet);
  const deleteSet = useWorkoutStore((s) => s.deleteSet);
  const addExerciseToWorkout = useWorkoutStore((s) => s.addExerciseToWorkout);
  const removeExerciseFromWorkout = useWorkoutStore(
    (s) => s.removeExerciseFromWorkout
  );
  const setExerciseRestSeconds = useWorkoutStore(
    (s) => s.setExerciseRestSeconds
  );

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [summaryModal, setSummaryModal] = useState<WorkoutSummary | null>(null);

  useEffect(() => {
    if (!activeWorkout) return;
    const updateClock = () => {
      const diff = Math.max(
        0,
        Math.floor(
          (Date.now() - new Date(activeWorkout.startedAt).getTime()) / 1000
        )
      );
      setElapsedSeconds(diff);
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, [activeWorkout]);

  const selectedExerciseIds = useMemo(
    () => activeWorkout?.exercises.map((e) => e.exerciseId) ?? [],
    [activeWorkout]
  );

  const leaveScreen = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleDiscard = () => {
    hapticSelection();
    confirmAction({
      title: 'Discard Workout?',
      message: 'All sets logged in this session will be lost.',
      confirmText: 'Discard',
      cancelText: 'Keep Training',
      destructive: true,
      onConfirm: () => {
        discardWorkout();
        leaveScreen();
      },
    });
  };

  const commitFinish = () => {
    const result = finishWorkout();
    if (result) {
      hapticSuccess();
      setSummaryModal(result);
    } else {
      leaveScreen();
    }
  };

  const handleFinish = () => {
    if (!activeWorkout) return;
    const completed = countCompletedSets(activeWorkout.exercises);
    if (completed === 0) {
      confirmAction({
        title: 'No Sets Completed',
        message: 'You have not checked off any sets yet. Discard this workout?',
        confirmText: 'Discard',
        cancelText: 'Keep Training',
        destructive: true,
        onConfirm: () => {
          discardWorkout();
          leaveScreen();
        },
      });
      return;
    }
    commitFinish();
  };

  const handleCloseSummary = () => {
    setSummaryModal(null);
    clearLastSummary();
    leaveScreen();
  };

  if (!activeWorkout && !summaryModal) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No Active Workout</Text>
        <Button title="Back to Home" onPress={leaveScreen} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Discard workout"
          onPress={handleDiscard}
          style={styles.discardBtn}
        >
          <Text style={styles.discardText}>Discard</Text>
        </Pressable>

        <Text style={styles.timer}>{formatDurationHMS(elapsedSeconds)}</Text>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Finish workout"
          onPress={handleFinish}
          haptic="light"
          style={styles.finishBtn}
        >
          <Text style={styles.finishText}>Finish</Text>
        </PressableScale>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            restTimerActive && styles.scrollWithTimer,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.routinePillWrap}>
            <View style={styles.routinePill}>
              <Text style={styles.routinePillText}>
                ROUTINE: {(activeWorkout?.routineName ?? 'FREESTYLE').toUpperCase()}
              </Text>
            </View>
          </View>

          {activeWorkout && activeWorkout.exercises.length === 0 ? (
            <View style={styles.emptyWorkoutCard}>
              <View style={styles.emptyIcon}>
                <Dumbbell size={26} color={colors.accent} />
              </View>
              <Text style={styles.emptyCardTitle}>Ready to Lift</Text>
              <Text style={styles.emptyCardBody}>
                Add your first exercise below to start tracking sets, weights,
                and automatic rest timers.
              </Text>
            </View>
          ) : null}

          {activeWorkout?.exercises.map((item) => {
            const ex = exercises.find((e) => e.id === item.exerciseId);
            const prevSets = getLatestExerciseHistory(sessions, item.exerciseId);
            const prevHint = formatPrevSetHint(prevSets, unit);

            return (
              <ExerciseCard
                key={item.exerciseId}
                workoutExercise={item}
                exercise={ex}
                prevHint={prevHint}
                unit={unit}
                onToggleSet={(setId) =>
                  toggleSetCompleted(item.exerciseId, setId)
                }
                onUpdateSet={(setId, patch) =>
                  updateSet(item.exerciseId, setId, patch)
                }
                onAddSet={() => addSet(item.exerciseId)}
                onDeleteSet={(setId) => deleteSet(item.exerciseId, setId)}
                onCycleRest={() => {
                  const idx = REST_CYCLE.indexOf(
                    item.restSeconds as (typeof REST_CYCLE)[number]
                  );
                  const next = REST_CYCLE[(idx + 1) % REST_CYCLE.length];
                  setExerciseRestSeconds(item.exerciseId, next);
                }}
                onRemoveExercise={() =>
                  removeExerciseFromWorkout(item.exerciseId)
                }
              />
            );
          })}

          <Button
            title="Add Exercise"
            variant="secondary"
            fullWidth
            icon={<Plus size={18} color={colors.textPrimary} />}
            onPress={() => setPickerVisible(true)}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <RestTimerBar />

      <ExercisePickerSheet
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        selectedIds={selectedExerciseIds}
        title="Add Exercise to Workout"
        onSelectExercise={(ex) => addExerciseToWorkout(ex.id)}
      />

      <WorkoutSummaryModal
        summary={summaryModal}
        unit={unit}
        onClose={handleCloseSummary}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: layout.screenPadding,
    gap: spacing.md,
  },
  emptyTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 20,
    color: colors.textPrimary,
  },
  header: {
    minHeight: 60,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  discardBtn: {
    minHeight: layout.minTapTarget,
    minWidth: 68,
    justifyContent: 'center',
  },
  discardText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 15,
    color: colors.alert,
  },
  timer: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 23,
    color: colors.textPrimary,
    ...tabularNums,
  },
  finishBtn: {
    minHeight: 40,
    minWidth: 74,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishText: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.onAccent,
  },
  scrollContent: {
    padding: layout.screenPadding,
    paddingBottom: 60,
    gap: layout.cardGap,
  },
  scrollWithTimer: {
    paddingBottom: 215,
  },
  routinePillWrap: {
    alignItems: 'center',
    marginBottom: 2,
  },
  routinePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  routinePillText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.textSecondary,
  },
  emptyWorkoutCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCardTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  emptyCardBody: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
