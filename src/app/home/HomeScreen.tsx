import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BadgeCheck,
  Bell,
  Camera,
  ClipboardList,
  Clock,
  Droplets,
  History,
  Lightbulb,
  MapPin,
  Navigation,
  ShieldAlert,
  Trash2,
  Waves,
  Wrench,
} from 'lucide-react-native';
import { CARD_SHADOW, COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { CitizenAvatar } from '../../components/common/CitizenAvatar';
import { CivicModal } from '../../components/common/CivicModal';
import { ComplaintDetailModal } from '../../components/common/ComplaintDetailModal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { MainTabKey } from '../../components/navigation/BottomNavBar';
import { useCivicStore } from '../../hooks/useCivicStore';
import { fetchCurrentGpsLocation, GpsResult } from '../../services/locationService';
import { Complaint, ComplaintCategory, ComplaintStatus } from '../../types/civic';
import { formatCompactDayMonth, formatTwoDigits, isComplaintActive } from '../../utils/formatters';

interface HomeScreenProps {
  onNavigateTab: (tab: MainTabKey, filterStatus?: ComplaintStatus | 'All') => void;
}

function getCategoryIcon(category: ComplaintCategory) {
  switch (category) {
    case 'Road and Infrastructure':
      return Wrench;
    case 'Sanitation':
      return Trash2;
    case 'Electricity':
      return Lightbulb;
    case 'Water Supply':
      return Droplets;
    case 'Public Safety':
      return ShieldAlert;
    case 'Drainage':
      return Waves;
    default:
      return ClipboardList;
  }
}

export function HomeScreen({ onNavigateTab }: HomeScreenProps) {
  const { profile, t, complaints, unreadCount, rateComplaint, deleteComplaint } =
    useCivicStore();
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [nearbyModalVisible, setNearbyModalVisible] = useState(false);
  const [gpsState, setGpsState] = useState<GpsResult | null>(null);

  useEffect(() => {
    let active = true;
    fetchCurrentGpsLocation().then((res) => {
      if (active) setGpsState(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const currentLocationLabel =
    gpsState?.status === 'locked'
      ? gpsState.location
      : gpsState?.status === 'denied'
        ? 'Location permission denied'
        : gpsState?.status === 'error'
          ? 'Current location unavailable'
          : 'Detecting current location...';

  const currentAreaLabel =
    gpsState?.status === 'locked' ? gpsState.ward : null;

  const stats = useMemo(() => {
    const total = complaints.length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    const pending = complaints.filter((c) => isComplaintActive(c.status)).length;
    return { total, resolved, pending };
  }, [complaints]);

  const recentComplaints = useMemo(() => complaints.slice(0, 3), [complaints]);
  const nearbyComplaints = useMemo(() => {
    if (!currentAreaLabel) {
      return complaints.filter((c) => isComplaintActive(c.status));
    }
    const areaLower = currentAreaLabel.toLowerCase();
    return complaints.filter(
      (c) =>
        isComplaintActive(c.status) &&
        (c.ward.toLowerCase() === areaLower ||
          c.location.toLowerCase().includes(areaLower))
    );
  }, [complaints, currentAreaLabel]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Greeting Header */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => onNavigateTab('Profile')}
            style={styles.profileRow}
            accessibilityRole="button"
            accessibilityLabel="Open Citizen Profile"
          >
            <CitizenAvatar
              name={profile.fullName}
              uri={profile.avatarUri}
              size={44}
              borderColor={COLORS.lightOutlineVariant}
            />
            <View>
              <Text style={styles.helloText}>{t.home.hello}, {profile.firstName}</Text>
              <Text style={styles.welcomeTitle}>{t.home.welcomeBack}</Text>
            </View>
          </Pressable>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setLocationModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Current Location"
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <MapPin size={18} color={COLORS.lightOnSurface} strokeWidth={2} />
            </Pressable>

            <Pressable
              onPress={() => onNavigateTab('Notifications')}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
            >
              <Bell size={18} color={COLORS.lightOnSurface} strokeWidth={2} />
              {unreadCount > 0 ? <View style={styles.unreadDot} /> : null}
            </Pressable>
          </View>
        </View>

        {/* Dark Ink-Black Civic Impact Card */}
        <View style={styles.impactCard}>
          <View style={styles.impactTextCol}>
            <Text style={styles.impactEyebrow}>{t.home.civicImpact}</Text>
            <Text style={styles.impactCount}>{stats.total} {t.home.reportsSuffix}</Text>
            <Text style={styles.impactSub}>{t.home.helpingCommunity}</Text>
          </View>
          <Image
            source={require('../../assets/images/civic-pin.png')}
            style={styles.impactPin}
            accessibilityLabel="Civic location pin"
          />
        </View>

        {/* Resolved / Pending Compact Split */}
        <View style={styles.splitRow}>
          <Pressable
            onPress={() => onNavigateTab('Complaints', 'Resolved')}
            style={({ pressed }) => [styles.resolvedCard, pressed && styles.pressed]}
          >
            <View>
              <Text style={styles.resolvedLabel}>{t.home.resolved}</Text>
              <Text style={styles.resolvedNum}>{formatTwoDigits(stats.resolved)}</Text>
            </View>
            <BadgeCheck size={24} color={COLORS.onIceBlue} strokeWidth={2} />
          </Pressable>

          <Pressable
            onPress={() => onNavigateTab('Complaints', 'In Progress')}
            style={({ pressed }) => [styles.pendingCard, pressed && styles.pressed]}
          >
            <View>
              <Text style={styles.pendingLabel}>{t.home.pending}</Text>
              <Text style={styles.pendingNum}>{formatTwoDigits(stats.pending)}</Text>
            </View>
            <Clock size={24} color={COLORS.lightOnSurfaceVariant} strokeWidth={2} />
          </Pressable>
        </View>

        {/* 4 Circular Quick Actions */}
        <View style={styles.quickActionsGrid}>
          <Pressable
            onPress={() => onNavigateTab('Submit')}
            style={({ pressed }) => [styles.quickActionItem, pressed && styles.pressed]}
          >
            <View style={styles.quickActionCircle}>
              <Camera size={19} color={COLORS.lightOnSurface} strokeWidth={2} />
            </View>
            <Text style={styles.quickActionLabel}>{t.home.report}</Text>
          </Pressable>

          <Pressable
            onPress={() => onNavigateTab('Complaints', 'All')}
            style={({ pressed }) => [styles.quickActionItem, pressed && styles.pressed]}
          >
            <View style={styles.quickActionCircle}>
              <ClipboardList size={19} color={COLORS.lightOnSurface} strokeWidth={2} />
            </View>
            <Text style={styles.quickActionLabel}>{t.home.myIssues}</Text>
          </Pressable>

          <Pressable
            onPress={() => setNearbyModalVisible(true)}
            style={({ pressed }) => [styles.quickActionItem, pressed && styles.pressed]}
          >
            <View style={styles.quickActionCircle}>
              <Navigation size={19} color={COLORS.lightOnSurface} strokeWidth={2} />
            </View>
            <Text style={styles.quickActionLabel}>{t.home.nearby}</Text>
          </Pressable>

          <Pressable
            onPress={() => onNavigateTab('Complaints', 'Resolved')}
            style={({ pressed }) => [styles.quickActionItem, pressed && styles.pressed]}
          >
            <View style={styles.quickActionCircleAccent}>
              <History size={19} color={COLORS.onIceBlue} strokeWidth={2} />
            </View>
            <Text style={styles.quickActionLabel}>{t.home.history}</Text>
          </Pressable>
        </View>

        {/* Recent Complaints */}
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentHeading}>{t.home.recentComplaints}</Text>
            <Pressable onPress={() => onNavigateTab('Complaints', 'All')} hitSlop={8}>
              <Text style={styles.seeAllText}>{t.home.seeAll}</Text>
            </Pressable>
          </View>

          <View style={styles.recentListCard}>
            {recentComplaints.length === 0 ? (
              <Pressable
                onPress={() => onNavigateTab('Submit')}
                style={styles.emptyRecentBox}
              >
                <Text style={styles.emptyRecentTitle}>No complaints uploaded yet</Text>
                <Text style={styles.emptyRecentSub}>
                  Tap Report or the camera button below to submit your first civic issue.
                </Text>
              </Pressable>
            ) : (
              recentComplaints.map((item, index) => {
                const IconComp = getCategoryIcon(item.category);
                const isLast = index === recentComplaints.length - 1;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setSelectedComplaint(item)}
                    style={({ pressed }) => [
                      styles.recentRow,
                      !isLast && styles.recentRowDivider,
                      pressed && styles.rowPressed,
                    ]}
                  >
                    <View style={styles.recentLeft}>
                      <View style={styles.recentIconCircle}>
                        <IconComp size={18} color={COLORS.lightOnSurface} strokeWidth={2} />
                      </View>
                      <View style={styles.recentTextCol}>
                        <Text style={styles.recentItemTitle} numberOfLines={1}>
                          {item.title}
                        </Text>
                        <Text style={styles.recentItemMeta}>
                          {formatCompactDayMonth(item.submittedDate)} • {item.referenceId}
                        </Text>
                      </View>
                    </View>
                    <StatusBadge
                      status={item.status}
                      highContrast={profile.accessibility.highContrastBadges}
                    />
                  </Pressable>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>

      {/* Complaint Details Modal */}
      <ComplaintDetailModal
        complaint={
          selectedComplaint
            ? complaints.find((c) => c.id === selectedComplaint.id) || null
            : null
        }
        visible={Boolean(selectedComplaint)}
        onClose={() => setSelectedComplaint(null)}
        onRate={rateComplaint}
        onDelete={deleteComplaint}
      />

      {/* Location Info Modal */}
      <CivicModal
        visible={locationModalVisible}
        onClose={() => setLocationModalVisible(false)}
        title="Current Location"
        subtitle={currentLocationLabel}
      >
        <View style={styles.modalCard}>
          <Text style={styles.modalLabel}>Detected GPS Position</Text>
          <Text style={styles.modalValue}>{currentLocationLabel}</Text>
          {gpsState?.status === 'locked' ? (
            <Text style={styles.modalHint}>Coordinates: {gpsState.coords}</Text>
          ) : (
            <Text style={styles.modalHint}>
              Enable device location services to auto-tag your current position.
            </Text>
          )}
        </View>
      </CivicModal>

      {/* Nearby Active Issues Modal */}
      <CivicModal
        visible={nearbyModalVisible}
        onClose={() => setNearbyModalVisible(false)}
        title={
          gpsState?.status === 'locked'
            ? `Nearby Issues • ${gpsState.location}`
            : 'Nearby Issues'
        }
        subtitle={`${nearbyComplaints.length} active civic reports near your current location`}
      >
        {nearbyComplaints.length === 0 ? (
          <Text style={styles.modalHint}>
            No active reports near {currentLocationLabel} right now.
          </Text>
        ) : (
          nearbyComplaints.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => {
                setNearbyModalVisible(false);
                setSelectedComplaint(c);
              }}
              style={styles.nearbyItem}
            >
              <View style={styles.nearbyTop}>
                <Text style={styles.nearbyRef}>{c.referenceId}</Text>
                <StatusBadge status={c.status} />
              </View>
              <Text style={styles.nearbyTitle}>{c.title}</Text>
              <Text style={styles.nearbyLoc}>{c.location}</Text>
            </Pressable>
          ))
        )}
      </CivicModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.lightSurface,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 116,
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingTop: SPACING.xs,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  helloText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  welcomeTitle: {
    ...TYPOGRAPHY.headlineMd,
    color: COLORS.lightOnSurface,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.lightSecondary,
    borderWidth: 1.5,
    borderColor: COLORS.lightSurfaceContainerLowest,
  },
  impactCard: {
    backgroundColor: COLORS.inkBlack,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    ...CARD_SHADOW,
  },
  impactTextCol: {
    flex: 1,
    gap: SPACING.xs,
  },
  impactEyebrow: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.iceBlue,
    letterSpacing: 0.6,
  },
  impactCount: {
    ...TYPOGRAPHY.displayLgMobile,
    color: COLORS.onInkBlack,
  },
  impactSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.darkOnSurfaceVariant,
  },
  impactPin: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.lg,
    resizeMode: 'cover',
  },
  splitRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  resolvedCard: {
    flex: 1,
    backgroundColor: COLORS.iceBlue,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resolvedLabel: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.onIceBlue,
  },
  resolvedNum: {
    ...TYPOGRAPHY.headlineLg,
    color: COLORS.onIceBlue,
    marginTop: 2,
  },
  pendingCard: {
    flex: 1,
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...CARD_SHADOW,
  },
  pendingLabel: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  pendingNum: {
    ...TYPOGRAPHY.headlineLg,
    color: COLORS.lightOnSurface,
    marginTop: 2,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
  },
  quickActionItem: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  quickActionCircle: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionCircleAccent: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightOnSurface,
  },
  announcementStrip: {
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    ...CARD_SHADOW,
  },
  announcementIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  announcementBody: {
    flex: 1,
  },
  announcementTitle: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
  },
  announcementSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  recentSection: {
    gap: SPACING.sm,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recentHeading: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  seeAllText: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  recentListCard: {
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...CARD_SHADOW,
  },
  emptyRecentBox: {
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  emptyRecentTitle: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  emptyRecentSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
    textAlign: 'center',
  },
  recentRow: {
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  recentRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightOutlineVariant,
  },
  recentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  recentIconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.lightSurfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentTextCol: {
    flex: 1,
  },
  recentItemTitle: {
    ...TYPOGRAPHY.bodyMdBold,
    color: COLORS.lightOnSurface,
  },
  recentItemMeta: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightOnSurfaceVariant,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.85,
  },
  rowPressed: {
    backgroundColor: COLORS.lightSurfaceContainerLow,
  },
  modalCard: {
    backgroundColor: COLORS.lightSurfaceContainerLow,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  modalLabel: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  modalValue: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  modalHint: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  nearbyItem: {
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 4,
  },
  nearbyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nearbyRef: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  nearbyTitle: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  nearbyLoc: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
});
