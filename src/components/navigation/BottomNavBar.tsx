import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, Camera, ClipboardList, Home, User } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useCivicStore } from '../../hooks/useCivicStore';

export type MainTabKey = 'Home' | 'Complaints' | 'Submit' | 'Notifications' | 'Profile';

interface BottomNavBarProps {
  activeTab: MainTabKey;
  onNavigate: (tab: MainTabKey) => void;
}

export function BottomNavBar({ activeTab, onNavigate }: BottomNavBarProps) {
  const insets = useSafeAreaInsets();
  const { unreadCount, t } = useCivicStore();

  const bottomOffset = Math.max(insets.bottom, SPACING.md);

  const renderTab = (
    tab: MainTabKey,
    label: string,
    IconComponent: typeof Home,
    showBadge = false
  ) => {
    const isActive = activeTab === tab;
    const tint = isActive ? COLORS.iceBlue : COLORS.darkOnSurfaceVariant;

    return (
      <Pressable
        key={tab}
        onPress={() => onNavigate(tab)}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
        accessibilityLabel={label}
        style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
      >
        <View style={styles.iconWrap}>
          <IconComponent size={20} color={tint} strokeWidth={isActive ? 2.4 : 1.9} />
          {showBadge && unreadCount > 0 ? <View style={styles.unreadDot} /> : null}
        </View>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
          style={[styles.tabLabel, { color: tint }]}
        >
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: bottomOffset }]}
    >
      <View style={styles.pillBar}>
        {renderTab('Home', t.nav.home, Home)}
        {renderTab('Complaints', t.nav.complaints, ClipboardList)}

        <Pressable
          onPress={() => onNavigate('Submit')}
          accessibilityRole="button"
          accessibilityLabel="Submit Grievance"
          style={({ pressed }) => [
            styles.centerAction,
            activeTab === 'Submit' && styles.centerActionActive,
            pressed && styles.pressed,
          ]}
        >
          <Camera size={24} color={COLORS.onIceBlue} strokeWidth={2.2} />
        </Pressable>

        {renderTab('Notifications', t.nav.notifications, Bell, true)}
        {renderTab('Profile', t.nav.profile, User)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    zIndex: 20,
  },
  pillBar: {
    backgroundColor: COLORS.inkBlack,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#141515',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.18,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  iconWrap: {
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 7,
    height: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
    borderWidth: 1,
    borderColor: COLORS.inkBlack,
  },
  tabLabel: {
    ...TYPOGRAPHY.labelSm,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 0.15,
  },
  centerAction: {
    width: 62,
    height: 62,
    marginTop: -24,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: COLORS.lightSurface,
  },
  centerActionActive: {
    borderColor: COLORS.inkBlack,
  },
  pressed: {
    opacity: 0.85,
  },
});
