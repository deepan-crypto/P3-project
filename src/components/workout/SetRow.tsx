import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  interpolateColor,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Flame, Trash2 } from 'lucide-react-native';

import { AnimatedCheck } from '@/components/ui/AnimatedCheck';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  springConfig,
  tabularNums,
} from '@/theme/tokens';
import { WeightUnit, WorkoutSet } from '@/types/workout';
import { hapticSelection, hapticWarning } from '@/utils/haptics';
import { displayToKg, kgToDisplay } from '@/utils/units';

export interface SetRowProps {
  set: WorkoutSet;
  displayIndex: number;
  unit: WeightUnit;
  canDelete: boolean;
  onToggleComplete: () => void;
  onUpdateSet: (
    patch: Partial<Pick<WorkoutSet, 'weightKg' | 'reps' | 'isWarmup'>>
  ) => void;
  onDelete: () => void;
}

function PRBadge() {
  const reducedMotion = useReducedMotion();
  const pop = useSharedValue(reducedMotion ? 1 : 0.6);
  const shimmer = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    pop.value = withSpring(1, springConfig.bouncy);
    shimmer.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1100 }),
        withTiming(0, { duration: 1100 })
      ),
      2,
      false
    );
  }, [reducedMotion, pop, shimmer]);

  const style = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ scale: pop.value }],
      opacity: 0.88 + shimmer.value * 0.12,
    };
  });

  return (
    <Animated.View style={[styles.prBadge, style]}>
      <Flame size={11} color={colors.onGold} fill={colors.onGold} />
      <Text style={styles.prText}>PR</Text>
    </Animated.View>
  );
}

export function SetRow({
  set,
  displayIndex,
  unit,
  canDelete,
  onToggleComplete,
  onUpdateSet,
  onDelete,
}: SetRowProps) {
  const swipeableRef = useRef<SwipeableMethods>(null);
  const reducedMotion = useReducedMotion();
  const completedProgress = useSharedValue(set.completed ? 1 : 0);

  const [weightText, setWeightText] = useState(() => {
    const val = kgToDisplay(set.weightKg, unit);
    return val === 0 ? '0' : String(val);
  });
  const [repsText, setRepsText] = useState(() => String(set.reps));
  const [editingWeight, setEditingWeight] = useState(false);
  const [editingReps, setEditingReps] = useState(false);

  useEffect(() => {
    if (!editingWeight) {
      const val = kgToDisplay(set.weightKg, unit);
      setWeightText(val === 0 ? '0' : String(val));
    }
  }, [set.weightKg, unit, editingWeight]);

  useEffect(() => {
    if (!editingReps) {
      setRepsText(String(set.reps));
    }
  }, [set.reps, editingReps]);

  useEffect(() => {
    completedProgress.value = reducedMotion
      ? set.completed
        ? 1
        : 0
      : withTiming(set.completed ? 1 : 0, { duration: 220 });
  }, [set.completed, reducedMotion, completedProgress]);

  const rowBgStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      backgroundColor: interpolateColor(
        completedProgress.value,
        [0, 1],
        [colors.surface, colors.accentRowSolid]
      ),
    };
  });

  const handleWeightChange = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, '');
    setWeightText(cleaned);
    const parsed = parseFloat(cleaned);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      onUpdateSet({ weightKg: displayToKg(parsed, unit) });
    } else if (cleaned === '') {
      onUpdateSet({ weightKg: 0 });
    }
  };

  const handleRepsChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setRepsText(cleaned);
    const parsed = parseInt(cleaned, 10);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      onUpdateSet({ reps: parsed });
    } else if (cleaned === '') {
      onUpdateSet({ reps: 0 });
    }
  };

  const handleToggleWarmup = () => {
    hapticSelection();
    onUpdateSet({ isWarmup: !set.isWarmup });
  };

  const handleDeletePress = () => {
    hapticWarning();
    swipeableRef.current?.close();
    onDelete();
  };

  const renderRightActions = () => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Delete set"
      onPress={handleDeletePress}
      style={styles.deleteAction}
    >
      <Trash2 size={18} color={colors.textPrimary} />
      <Text style={styles.deleteText}>Delete</Text>
    </Pressable>
  );

  const content = (
    <Animated.View style={[styles.row, rowBgStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          set.isWarmup ? 'Warmup set, tap to change' : `Set ${displayIndex}, tap for warmup`
        }
        onPress={handleToggleWarmup}
        style={styles.setCell}
      >
        <View style={[styles.setBadge, set.isWarmup && styles.warmupBadge]}>
          <Text
            style={[
              styles.setNumber,
              set.isWarmup && styles.warmupText,
              set.completed && !set.isWarmup && styles.setNumberCompleted,
            ]}
          >
            {set.isWarmup ? 'W' : displayIndex}
          </Text>
        </View>
      </Pressable>

      <View style={styles.inputCell}>
        <TextInput
          value={weightText}
          onChangeText={handleWeightChange}
          onFocus={() => setEditingWeight(true)}
          onBlur={() => {
            setEditingWeight(false);
            const val = kgToDisplay(set.weightKg, unit);
            setWeightText(val === 0 ? '0' : String(val));
          }}
          keyboardType="decimal-pad"
          selectTextOnFocus
          returnKeyType="done"
          placeholder="0"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            set.completed && styles.inputCompleted,
          ]}
          accessibilityLabel={`Weight in ${unit}`}
        />
      </View>

      <View style={styles.repsCell}>
        <TextInput
          value={repsText}
          onChangeText={handleRepsChange}
          onFocus={() => setEditingReps(true)}
          onBlur={() => {
            setEditingReps(false);
            setRepsText(String(set.reps));
          }}
          keyboardType="number-pad"
          selectTextOnFocus
          returnKeyType="done"
          placeholder="0"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            set.completed && styles.inputCompleted,
          ]}
          accessibilityLabel="Reps"
        />
        {set.isPR ? <PRBadge /> : null}
      </View>

      <View style={styles.checkCell}>
        <AnimatedCheck
          checked={set.completed}
          onToggle={onToggleComplete}
          accessibilityLabel={`Mark set ${displayIndex} complete`}
        />
      </View>

      {Platform.OS === 'web' && canDelete ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Delete set"
          onPress={handleDeletePress}
          style={styles.webDeleteBtn}
        >
          <Trash2 size={15} color={colors.alert} />
        </Pressable>
      ) : null}
    </Animated.View>
  );

  return (
    <Animated.View
      layout={reducedMotion ? undefined : LinearTransition.springify().damping(20)}
      style={styles.wrapper}
    >
      {canDelete && Platform.OS !== 'web' ? (
        <ReanimatedSwipeable
          ref={swipeableRef}
          friction={2}
          rightThreshold={36}
          dragOffsetFromRight={-16}
          dragOffsetFromLeft={1000}
          overshootRight={false}
          childrenContainerStyle={styles.swipeChildren}
          renderRightActions={renderRightActions}
        >
          {content}
        </ReanimatedSwipeable>
      ) : (
        content
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  swipeChildren: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  webDeleteBtn: {
    width: 32,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xxs,
    borderRadius: radius.md,
    gap: 6,
  },
  setCell: {
    width: 40,
    minHeight: layout.minTapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setBadge: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warmupBadge: {
    backgroundColor: colors.goldMuted,
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },
  setNumber: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.textSecondary,
    ...tabularNums,
  },
  setNumberCompleted: {
    color: colors.accent,
  },
  warmupText: {
    color: colors.gold,
  },
  inputCell: {
    flex: 1,
    minHeight: layout.minTapTarget,
    justifyContent: 'center',
  },
  repsCell: {
    flex: 1.15,
    minHeight: layout.minTapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  input: {
    flex: 1,
    minWidth: 46,
    minHeight: 42,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 6,
    textAlign: 'center',
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.textPrimary,
    ...tabularNums,
  },
  inputCompleted: {
    backgroundColor: colors.surfaceElevatedMuted,
    borderColor: colors.accentBorder,
  },
  prBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.gold,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  prText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 11,
    color: colors.onGold,
    letterSpacing: 0.4,
  },
  checkCell: {
    width: layout.minTapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteAction: {
    width: 88,
    backgroundColor: colors.alert,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.md,
    marginLeft: spacing.xs,
    gap: 2,
  },
  deleteText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.textPrimary,
  },
});
