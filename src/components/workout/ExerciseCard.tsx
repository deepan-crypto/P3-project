import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  LinearTransition,
  useReducedMotion,
} from 'react-native-reanimated';
import { Clock, Plus, Trash2 } from 'lucide-react-native';

import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { SetRow } from '@/components/workout/SetRow';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  tabularNums,
} from '@/theme/tokens';
import {
  Exercise,
  WeightUnit,
  WorkoutExercise,
  WorkoutSet,
} from '@/types/workout';
import { hapticSelection } from '@/utils/haptics';

export interface ExerciseCardProps {
  workoutExercise: WorkoutExercise;
  exercise?: Exercise;
  prevHint: string | null;
  unit: WeightUnit;
  onToggleSet: (setId: string) => void;
  onUpdateSet: (
    setId: string,
    patch: Partial<Pick<WorkoutSet, 'weightKg' | 'reps' | 'isWarmup'>>
  ) => void;
  onAddSet: () => void;
  onDeleteSet: (setId: string) => void;
  onCycleRest: () => void;
  onRemoveExercise: () => void;
}

export function ExerciseCard({
  workoutExercise,
  exercise,
  prevHint,
  unit,
  onToggleSet,
  onUpdateSet,
  onAddSet,
  onDeleteSet,
  onCycleRest,
  onRemoveExercise,
}: ExerciseCardProps) {
  const reducedMotion = useReducedMotion();
  let workingSetNum = 0;

  return (
    <Animated.View
      entering={
        reducedMotion
          ? undefined
          : FadeInDown.duration(240).springify().damping(20)
      }
      layout={
        reducedMotion ? undefined : LinearTransition.springify().damping(20)
      }
    >
      <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{exercise?.name ?? 'Exercise'}</Text>
          <View style={styles.subRow}>
            {prevHint ? (
              <Text style={styles.prevHint}>{prevHint}</Text>
            ) : (
              <Text style={styles.prevHint}>No previous history</Text>
            )}
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Rest timer ${workoutExercise.restSeconds} seconds, tap to cycle`}
            onPress={() => {
              hapticSelection();
              onCycleRest();
            }}
            style={styles.restPill}
          >
            <Clock size={13} color={colors.accent} />
            <Text style={styles.restPillText}>
              {workoutExercise.restSeconds}s
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${exercise?.name ?? 'exercise'}`}
            onPress={() => {
              hapticSelection();
              onRemoveExercise();
            }}
            style={styles.removeBtn}
          >
            <Trash2 size={16} color={colors.textMuted} />
          </Pressable>
        </View>
      </View>

      <View style={styles.columnHeaders}>
        <Text style={[styles.colLabel, styles.colSet]}>SET</Text>
        <Text style={[styles.colLabel, styles.colMetric]}>
          {unit.toUpperCase()}
        </Text>
        <Text style={[styles.colLabel, styles.colReps]}>REPS</Text>
        <Text style={[styles.colLabel, styles.colCheck]}>✓</Text>
      </View>

      <View style={styles.setsList}>
        {workoutExercise.sets.map((set) => {
          if (!set.isWarmup) {
            workingSetNum += 1;
          }
          return (
            <SetRow
              key={set.id}
              set={set}
              displayIndex={set.isWarmup ? 0 : workingSetNum}
              unit={unit}
              canDelete={workoutExercise.sets.length > 1}
              onToggleComplete={() => onToggleSet(set.id)}
              onUpdateSet={(patch) => onUpdateSet(set.id, patch)}
              onDelete={() => onDeleteSet(set.id)}
            />
          );
        })}
      </View>

      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Add set to ${exercise?.name ?? 'exercise'}`}
        onPress={onAddSet}
        haptic="light"
        highlightBorder
        style={styles.addSetBtn}
      >
        <Plus size={16} color={colors.textSecondary} />
        <Text style={styles.addSetText}>Add Set</Text>
      </PressableScale>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  prevHint: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.textMuted,
    ...tabularNums,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  restPill: {
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  restPillText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.textSecondary,
    ...tabularNums,
  },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  columnHeaders: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xxs,
    gap: 6,
    marginTop: 2,
  },
  colLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: colors.textMuted,
    textAlign: 'center',
  },
  colSet: {
    width: 40,
  },
  colMetric: {
    flex: 1,
  },
  colReps: {
    flex: 1.15,
  },
  colCheck: {
    width: layout.minTapTarget,
    color: colors.accent,
  },
  setsList: {
    gap: 6,
  },
  addSetBtn: {
    minHeight: layout.minTapTarget,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 2,
  },
  addSetText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
});
