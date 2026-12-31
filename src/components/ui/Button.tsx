import React from 'react';
import { StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import {
  colors,
  fontFamilies,
  layout,
  radius,
  spacing,
} from '@/theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  icon,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
  accessibilityLabel,
}: ButtonProps) {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isDanger = variant === 'danger';

  const containerVariantStyle: ViewStyle = isPrimary
    ? styles.primaryContainer
    : isSecondary
      ? styles.secondaryContainer
      : isDanger
        ? styles.dangerContainer
        : styles.ghostContainer;

  const textColor = isPrimary
    ? colors.onAccent
    : isDanger
      ? colors.alert
      : colors.textPrimary;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      disabled={disabled}
      haptic={isPrimary ? 'light' : 'selection'}
      highlightBorder={isSecondary}
      defaultBorderColor={colors.border}
      activeBorderColor={colors.borderHighlight}
      onPress={onPress}
      style={[
        styles.base,
        size === 'lg' ? styles.sizeLg : styles.sizeMd,
        containerVariantStyle,
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          size === 'md' && styles.labelMd,
          { color: textColor },
          textStyle,
        ]}
      >
        {title}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.minTapTarget,
    minWidth: layout.minTapTarget,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
  sizeLg: {
    height: 52,
  },
  sizeMd: {
    height: 48,
    paddingHorizontal: spacing.md,
  },
  fullWidth: {
    width: '100%',
  },
  primaryContainer: {
    backgroundColor: colors.accent,
  },
  secondaryContainer: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dangerContainer: {
    backgroundColor: colors.alertMuted,
    borderWidth: 1,
    borderColor: colors.alertBorder,
  },
  ghostContainer: {
    backgroundColor: colors.transparent,
  },
  disabled: {
    opacity: 0.45,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    letterSpacing: -0.1,
  },
  labelMd: {
    fontSize: 14,
  },
});
