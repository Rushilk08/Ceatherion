import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, TYPOGRAPHY } from '../../constants/theme';

interface CitizenAvatarProps {
  name: string;
  uri?: string;
  size?: number;
  borderColor?: string;
  borderWidth?: number;
}

export function CitizenAvatar({
  name,
  uri,
  size = 44,
  borderColor = COLORS.lightOutlineVariant,
  borderWidth = 1,
}: CitizenAvatarProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[
          styles.image,
          {
            width: size,
            height: size,
            borderRadius: RADIUS.full,
            borderColor,
            borderWidth,
          },
        ]}
        accessibilityLabel={name}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius: RADIUS.full,
          borderColor,
          borderWidth,
        },
      ]}
      accessibilityLabel={name}
    >
      <Text style={[styles.initials, { fontSize: Math.round(size * 0.36) }]}>
        {initials || 'CV'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    resizeMode: 'cover',
  },
  fallback: {
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.onIceBlue,
  },
});
