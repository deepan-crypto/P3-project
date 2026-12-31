import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { colors, radius, spacing } from '@/theme/tokens';

export interface CardProps {
  children: React.ReactNode;
  elevated?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  noPadding?: boolean;
  accentBorder?: boolean;
}

export function Card({
  children,
  elevated = false,
  onPress,
  style,
  noPadding = false,
  accentBorder = false,
}: CardProps) {
  const cardStyle = [
    styles.base,
    elevated ? styles.elevated : styles.surface,
    accentBorder && styles.accentBorder,
    !noPadding && styles.padded,
    style,
  ];

  if (onPress) {
    return (
      <PressableScale
        onPress={onPress}
        highlightBorder
        defaultBorderColor={accentBorder ? colors.accentBorder : colors.border}
        activeBorderColor={accentBorder ? colors.accent : colors.borderHighlight}
        haptic="selection"
        style={cardStyle}
      >
        {children}
      </PressableScale>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  surface: {
    backgroundColor: colors.surface,
  },
  elevated: {
    backgroundColor: colors.surfaceElevated,
  },
  accentBorder: {
    borderColor: colors.accentBorder,
  },
  padded: {
    padding: spacing.md,
  },
});
