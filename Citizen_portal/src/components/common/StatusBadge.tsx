import React from 'react';
import { StyleSheet, Text, View, ViewStyle, StyleProp } from 'react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useCivicStore } from '../../hooks/useCivicStore';
import { ComplaintStatus } from '../../types/civic';

interface StatusBadgeProps {
  status: ComplaintStatus;
  style?: StyleProp<ViewStyle>;
  highContrast?: boolean;
}

const STATUS_STYLE_MAP: Record<
  ComplaintStatus,
  { bg: string; text: string }
> = {
  Submitted: {
    bg: COLORS.lightSurfaceContainer,
    text: COLORS.lightOnSurface,
  },
  'Under Review': {
    bg: COLORS.warningContainer,
    text: COLORS.onWarningContainer,
  },
  'In Progress': {
    bg: COLORS.iceBlue,
    text: COLORS.onIceBlue,
  },
  Resolved: {
    bg: COLORS.successContainer,
    text: COLORS.onSuccessContainer,
  },
  Rejected: {
    bg: COLORS.lightErrorContainer,
    text: COLORS.lightOnErrorContainer,
  },
};

export function StatusBadge({ status, style, highContrast = false }: StatusBadgeProps) {
  const { t } = useCivicStore();
  const palette = STATUS_STYLE_MAP[status];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg },
        highContrast && { borderWidth: 1, borderColor: palette.text },
        style,
      ]}
    >
      <Text style={[styles.text, { color: palette.text }]}>{t.status[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  text: {
    ...TYPOGRAPHY.labelSm,
  },
});
