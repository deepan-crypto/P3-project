import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { colors, fontFamilies, tabularNums } from '@/theme/tokens';
import { formatDurationMS } from '@/utils/units';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface RingTimerProps {
  totalSeconds: number;
  remainingSeconds: number;
  size?: number;
  strokeWidth?: number;
}

export function RingTimer({
  totalSeconds,
  remainingSeconds,
  size = 62,
  strokeWidth = 4.5,
}: RingTimerProps) {
  const reducedMotion = useReducedMotion();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress =
    totalSeconds > 0
      ? Math.max(0, Math.min(1, remainingSeconds / totalSeconds))
      : 0;
  const isFinalCountdown = remainingSeconds > 0 && remainingSeconds <= 3;

  const animatedProgress = useSharedValue(progress);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) {
      animatedProgress.value = progress;
      return;
    }
    animatedProgress.value = withTiming(progress, {
      duration: 280,
      easing: Easing.linear,
    });
  }, [progress, reducedMotion, animatedProgress]);

  useEffect(() => {
    if (isFinalCountdown && !reducedMotion) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 240 }),
          withTiming(1, { duration: 240 })
        ),
        -1,
        true
      );
    } else {
      pulse.value = withTiming(1, { duration: 150 });
    }
  }, [isFinalCountdown, reducedMotion, pulse]);

  const animatedCircleProps = useAnimatedProps(() => {
    'worklet';
    return {
      strokeDashoffset: circumference * (1 - animatedProgress.value),
    };
  });

  const pulseStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ scale: pulse.value }],
    };
  });

  const ringColor = isFinalCountdown ? colors.alert : colors.accent;

  return (
    <Animated.View
      style={[
        styles.container,
        { width: size, height: size },
        pulseStyle,
      ]}
    >
      <Svg
        width={size}
        height={size}
        style={[styles.svg, { transform: [{ rotate: '-90deg' }] }]}
      >
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeLinecap="round"
          fill="none"
          animatedProps={animatedCircleProps}
        />
      </Svg>
      <View style={styles.centerTextWrap}>
        <Text
          style={[
            styles.timeText,
            isFinalCountdown && { color: colors.alert },
          ]}
        >
          {formatDurationMS(remainingSeconds)}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  centerTextWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.textPrimary,
    ...tabularNums,
  },
});
