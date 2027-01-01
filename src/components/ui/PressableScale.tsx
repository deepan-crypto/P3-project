import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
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

  const flattened = StyleSheet.flatten(style) ?? {};
  const outerLayoutStyle: ViewStyle = {
    ...(flattened.flex !== undefined ? { flex: flattened.flex } : {}),
    ...(flattened.flexGrow !== undefined
      ? { flexGrow: flattened.flexGrow }
      : {}),
    ...(flattened.flexShrink !== undefined
      ? { flexShrink: flattened.flexShrink }
      : {}),
    ...(flattened.width !== undefined ? { width: flattened.width } : {}),
    ...(flattened.alignSelf !== undefined
      ? { alignSelf: flattened.alignSelf }
      : {}),
    ...(flattened.margin !== undefined ? { margin: flattened.margin } : {}),
    ...(flattened.marginTop !== undefined
      ? { marginTop: flattened.marginTop }
      : {}),
    ...(flattened.marginBottom !== undefined
      ? { marginBottom: flattened.marginBottom }
      : {}),
    ...(flattened.marginLeft !== undefined
      ? { marginLeft: flattened.marginLeft }
      : {}),
    ...(flattened.marginRight !== undefined
      ? { marginRight: flattened.marginRight }
      : {}),
    ...(flattened.marginHorizontal !== undefined
      ? { marginHorizontal: flattened.marginHorizontal }
      : {}),
    ...(flattened.marginVertical !== undefined
      ? { marginVertical: flattened.marginVertical }
      : {}),
  };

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
    <Pressable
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
      style={outerLayoutStyle}
    >
      <Animated.View style={[style, styles.innerResetMargin, animatedStyle]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  innerResetMargin: {
    margin: 0,
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 0,
    marginHorizontal: 0,
    marginVertical: 0,
  },
});
