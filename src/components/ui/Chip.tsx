import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { colors, fontFamilies, radius, spacing } from '@/theme/tokens';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: React.ReactNode;
  tone?: 'default' | 'accent' | 'alert';
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  tone = 'default',
  style,
}: ChipProps) {
  const isAccent = selected || tone === 'accent';
  const isAlert = tone === 'alert';

  const containerStyle = [
    styles.base,
    isAlert
      ? styles.alertBg
      : isAccent
        ? styles.selectedBg
        : styles.defaultBg,
    style,
  ];

  const textStyle = [
    styles.label,
    isAlert
      ? styles.alertText
      : isAccent
        ? styles.selectedText
        : styles.defaultText,
  ];

  const content = (
    <>
      {icon}
      <Text numberOfLines={1} style={textStyle}>
        {label}
      </Text>
    </>
  );

  if (onPress) {
    return (
      <PressableScale
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={onPress}
        haptic="selection"
        scaleTo={0.96}
        hitSlop={6}
        style={containerStyle}
      >
        {content}
      </PressableScale>
    );
  }

  return <View style={containerStyle}>{content}</View>;
}

const styles = StyleSheet.create({
  base: {
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  defaultBg: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
  },
  selectedBg: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  alertBg: {
    backgroundColor: colors.alertMuted,
    borderColor: colors.alertBorder,
  },
  label: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 13,
  },
  defaultText: {
    color: colors.textSecondary,
  },
  selectedText: {
    color: colors.onAccent,
    fontFamily: fontFamilies.bold,
  },
  alertText: {
    color: colors.alert,
    fontFamily: fontFamilies.bold,
  },
});
