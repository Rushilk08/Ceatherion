import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'dangerOutline';

interface CivicButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  leftIcon?: React.ReactNode;
  rightBadgeIcon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
  accessibilityLabel?: string;
}

export function CivicButton({
  label,
  onPress,
  variant = 'primary',
  leftIcon,
  rightBadgeIcon,
  disabled = false,
  loading = false,
  style,
  compact = false,
  accessibilityLabel,
}: CivicButtonProps) {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isDanger = variant === 'dangerOutline';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compactPadding : styles.regularPadding,
        isPrimary && styles.primary,
        isSecondary && styles.secondary,
        variant === 'outline' && styles.outline,
        isDanger && styles.dangerOutline,
        rightBadgeIcon ? styles.withRightBadge : null,
        (disabled || loading) && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isPrimary ? COLORS.onInkBlack : COLORS.inkBlack}
        />
      ) : (
        <View style={styles.innerRow}>
          {leftIcon ? <View style={styles.leftIconWrap}>{leftIcon}</View> : null}
          <Text
            style={[
              styles.label,
              isPrimary && styles.primaryLabel,
              isSecondary && styles.secondaryLabel,
              variant === 'outline' && styles.outlineLabel,
              isDanger && styles.dangerLabel,
            ]}
          >
            {label}
          </Text>
          {rightBadgeIcon ? (
            <View style={styles.rightBadge}>{rightBadgeIcon}</View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regularPadding: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  compactPadding: {
    paddingVertical: 10,
    paddingHorizontal: SPACING.md,
  },
  withRightBadge: {
    paddingVertical: 6,
    paddingLeft: SPACING.lg,
    paddingRight: 6,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  leftIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightBadge: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  primary: {
    backgroundColor: COLORS.inkBlack,
  },
  secondary: {
    backgroundColor: COLORS.iceBlue,
  },
  outline: {
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
  },
  dangerOutline: {
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
  },
  label: {
    ...TYPOGRAPHY.labelLg,
  },
  primaryLabel: {
    color: COLORS.onInkBlack,
  },
  secondaryLabel: {
    color: COLORS.onIceBlue,
  },
  outlineLabel: {
    color: COLORS.lightOnSurface,
  },
  dangerLabel: {
    color: COLORS.lightError,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.88,
  },
});
