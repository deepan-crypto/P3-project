import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutDown,
  useReducedMotion,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { PressableScale } from '@/components/ui/PressableScale';
import { RingTimer } from '@/components/ui/RingTimer';
import { useWorkoutStore } from '@/store/useWorkoutStore';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
  tabularNums,
} from '@/theme/tokens';
import { RestDurationOption } from '@/types/workout';

const PRESETS: RestDurationOption[] = [60, 90, 120];

export function RestTimerBar() {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const restTimer = useWorkoutStore((s) => s.restTimer);
  const tickRestTimer = useWorkoutStore((s) => s.tickRestTimer);
  const adjustRestTimer = useWorkoutStore((s) => s.adjustRestTimer);
  const setRestTimerDuration = useWorkoutStore((s) => s.setRestTimerDuration);
  const skipRestTimer = useWorkoutStore((s) => s.skipRestTimer);

  const lastBeepSecond = useRef<number | null>(null);

  useEffect(() => {
    if (!restTimer.active) {
      lastBeepSecond.current = null;
      return;
    }

    const interval = setInterval(() => {
      tickRestTimer();
    }, 250);

    return () => clearInterval(interval);
  }, [restTimer.active, tickRestTimer]);

  useEffect(() => {
    if (!restTimer.active) return;
    if (
      restTimer.remainingSeconds > 0 &&
      restTimer.remainingSeconds <= 3 &&
      lastBeepSecond.current !== restTimer.remainingSeconds
    ) {
      lastBeepSecond.current = restTimer.remainingSeconds;
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [restTimer.active, restTimer.remainingSeconds]);

  if (!restTimer.active) {
    return null;
  }

  return (
    <Animated.View
      entering={reducedMotion ? undefined : FadeInDown.duration(220).springify().damping(22)}
      exiting={reducedMotion ? undefined : FadeOutDown.duration(180)}
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, spacing.md) },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={styles.restingLabel}>RESTING</Text>
        <View style={styles.presets}>
          {PRESETS.map((preset) => {
            const selected = restTimer.totalSeconds === preset;
            return (
              <Pressable
                key={preset}
                accessibilityRole="button"
                accessibilityLabel={`Set rest timer to ${preset} seconds`}
                onPress={() => {
                  void Haptics.selectionAsync();
                  setRestTimerDuration(preset);
                }}
                style={[styles.presetChip, selected && styles.presetChipActive]}
              >
                <Text
                  style={[
                    styles.presetText,
                    selected && styles.presetTextActive,
                  ]}
                >
                  {preset}s
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.controlsRow}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Subtract 15 seconds"
          onPress={() => adjustRestTimer(-15)}
          haptic="selection"
          style={styles.adjustBtn}
        >
          <Text style={styles.adjustText}>-15s</Text>
        </PressableScale>

        <RingTimer
          totalSeconds={restTimer.totalSeconds}
          remainingSeconds={restTimer.remainingSeconds}
          size={66}
          strokeWidth={4.5}
        />

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Add 15 seconds"
          onPress={() => adjustRestTimer(15)}
          haptic="selection"
          style={styles.adjustBtn}
        >
          <Text style={styles.adjustText}>+15s</Text>
        </PressableScale>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Skip rest timer"
          onPress={skipRestTimer}
          haptic="light"
          style={styles.skipBtn}
        >
          <Text style={styles.skipText}>Skip</Text>
        </PressableScale>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderHighlight,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  restingLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.textMuted,
  },
  presets: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  presetChip: {
    minHeight: 30,
    paddingHorizontal: 10,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetChipActive: {
    backgroundColor: colors.accentMuted,
    borderColor: colors.accentBorder,
  },
  presetText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 12,
    color: colors.textMuted,
    ...tabularNums,
  },
  presetTextActive: {
    color: colors.accent,
    fontFamily: fontFamilies.bold,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  adjustBtn: {
    minHeight: layout.minTapTarget,
    minWidth: 64,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustText: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.textPrimary,
    ...tabularNums,
  },
  skipBtn: {
    minHeight: layout.minTapTarget,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
