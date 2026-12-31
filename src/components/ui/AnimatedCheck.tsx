import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Check } from 'lucide-react-native';

import { colors, layout, radius, springConfig } from '@/theme/tokens';
import { hapticMedium, hapticSelection } from '@/utils/haptics';

export interface AnimatedCheckProps {
  checked: boolean;
  onToggle: () => void;
  accessibilityLabel?: string;
}

export function AnimatedCheck({
  checked,
  onToggle,
  accessibilityLabel = 'Complete set',
}: AnimatedCheckProps) {
  const scale = useSharedValue(1);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      scale.value = 1;
      return;
    }
    if (checked) {
      scale.value = withSequence(
        withTiming(0.6, { duration: 45 }),
        withSpring(1.1, springConfig.bouncy),
        withSpring(1, springConfig.snappy)
      );
    } else {
      scale.value = withSpring(1, springConfig.snappy);
    }
  }, [checked, reducedMotion, scale]);

  const animStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePress = () => {
    if (!checked) {
      hapticMedium();
    } else {
      hapticSelection();
    }
    onToggle();
  };

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      onPress={handlePress}
      style={styles.hitTarget}
    >
      <Animated.View
        style={[
          styles.circle,
          checked ? styles.checkedCircle : styles.uncheckedCircle,
          animStyle,
        ]}
      >
        {checked ? (
          <Check size={17} strokeWidth={3} color={colors.onAccent} />
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitTarget: {
    width: layout.minTapTarget,
    height: layout.minTapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  checkedCircle: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  uncheckedCircle: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderHighlight,
  },
});
