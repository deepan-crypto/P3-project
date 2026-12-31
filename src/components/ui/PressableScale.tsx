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

import { colors, springConfig } from '@/theme/tokens';
import { hapticLight, hapticSelection } from '@/utils/haptics';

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
    'worklet';
    const scale = reducedMotion ? 1 : 1 - pressed.value * (1 - scaleTo);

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
  });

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
          hapticLight();
        } else if (haptic === 'selection') {
          hapticSelection();
        }
        onPress?.(e);
      }}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
