import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { CARD_SHADOW, COLORS, RADIUS, SPACING } from '../../constants/theme';

type CardVariant = 'surface' | 'dark' | 'iceBlue';

interface CivicCardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  style?: StyleProp<ViewStyle>;
  padding?: 'md' | 'lg';
}

export function CivicCard({
  children,
  variant = 'surface',
  style,
  padding = 'md',
}: CivicCardProps) {
  return (
    <View
      style={[
        styles.base,
        padding === 'lg' ? styles.padLg : styles.padMd,
        variant === 'surface' && styles.surface,
        variant === 'dark' && styles.dark,
        variant === 'iceBlue' && styles.iceBlue,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.xl,
  },
  padMd: {
    padding: SPACING.md,
  },
  padLg: {
    padding: SPACING.lg,
  },
  surface: {
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    ...CARD_SHADOW,
  },
  dark: {
    backgroundColor: COLORS.inkBlack,
    ...CARD_SHADOW,
  },
  iceBlue: {
    backgroundColor: COLORS.iceBlue,
  },
});
