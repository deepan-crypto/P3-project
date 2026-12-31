import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { colors, springConfig } from '@/theme/tokens';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  highlightBorder?: boolean;
  defaultBorderColor?: string;
  activeBorderColor?: string;
  haptic?: 'none' | 'light' | 'selection';
}

export function PressableScale({
  children,
  style,
  scaleTo = 0.97,
  highlightBorder = false,
  defaultBorderColor = colors.border,
  activeBorderColor = colors.borderHighlight,
  haptic = 'none',
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  ...rest
}: PressableScaleProps) {
  const pressed = useSharedValue(0);
  const reducedMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => {
    const scale = reducedMotion
      ? 1
      : 1 - pressed.value * (1 - scaleTo);

    if (highlightBorder) {
      return {
        transform: [{ scale }],
        borderColor: interpolateColor(
          pressed.value,
          [0, 1],
          [defaultBorderColor, activeBorderColor]
        ),
      };
    }

    return {
      transform: [{ scale }],
    };
  }, [reducedMotion, scaleTo, highlightBorder, defaultBorderColor, activeBorderColor]);

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={(e) => {
        pressed.value = reducedMotion
          ? 1
          : withSpring(1, springConfig.snappy);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        pressed.value = reducedMotion
          ? 0
          : withSpring(0, springConfig.snappy);
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic === 'light') {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } else if (haptic === 'selection') {
          void Haptics.selectionAsync();
        }
        onPress?.(e);
      }}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
