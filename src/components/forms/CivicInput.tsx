import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';

interface CivicInputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  rightActionLabel?: string;
  onRightActionPress?: () => void;
  isPassword?: boolean;
  multiline?: boolean;
}

export function CivicInput({
  label,
  error,
  rightActionLabel,
  onRightActionPress,
  isPassword = false,
  multiline = false,
  ...rest
}: CivicInputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {rightActionLabel && onRightActionPress ? (
          <Pressable onPress={onRightActionPress} hitSlop={8}>
            <Text style={styles.rightAction}>{rightActionLabel}</Text>
          </Pressable>
        ) : null}
      </View>

      <View
        style={[
          styles.inputWrap,
          multiline && styles.multilineWrap,
          focused && styles.focusedBorder,
          Boolean(error) && styles.errorBorder,
        ]}
      >
        <TextInput
          {...rest}
          multiline={multiline}
          secureTextEntry={isPassword && hidden}
          placeholderTextColor={COLORS.lightOutline}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.multilineInput]}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            style={styles.eyeBtn}
            hitSlop={8}
          >
            {hidden ? (
              <Eye size={18} color={COLORS.lightOnSurfaceVariant} />
            ) : (
              <EyeOff size={18} color={COLORS.lightOnSurfaceVariant} />
            )}
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
  },
  rightAction: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightSecondary,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    backgroundColor: COLORS.lightSurfaceContainerLow,
    paddingHorizontal: SPACING.md,
    minHeight: 46,
  },
  multilineWrap: {
    alignItems: 'flex-start',
    paddingVertical: SPACING.sm,
    minHeight: 92,
  },
  focusedBorder: {
    borderColor: COLORS.inkBlack,
  },
  errorBorder: {
    borderColor: COLORS.lightError,
  },
  input: {
    flex: 1,
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.lightOnSurface,
    paddingVertical: SPACING.sm,
  },
  multilineInput: {
    textAlignVertical: 'top',
    minHeight: 74,
    paddingVertical: 2,
  },
  eyeBtn: {
    paddingLeft: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  errorText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightError,
  },
});
