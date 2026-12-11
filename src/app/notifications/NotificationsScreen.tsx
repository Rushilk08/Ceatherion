import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BadgeCheck,
  ClipboardList,
  HardHat,
  Megaphone,
} from 'lucide-react-native';
import { CARD_SHADOW, COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { CivicButton } from '../../components/buttons/CivicButton';
import { CivicCard } from '../../components/cards/CivicCard';
import { CivicModal } from '../../components/common/CivicModal';
import { useCivicStore } from '../../hooks/useCivicStore';
import { NotificationItem } from '../../types/civic';

type NotifTab = 'all' | 'complaint_update' | 'official_announcement';

interface NotificationsScreenProps {
  onOpenComplaint: (complaintId: string) => void;
}

function getNotificationIcon(iconName: NotificationItem['iconName']) {
  switch (iconName) {
    case 'engineering':
      return HardHat;
    case 'verified':
      return BadgeCheck;
    case 'campaign':
      return Megaphone;
    default:
      return ClipboardList;
  }
}

export function NotificationsScreen({ onOpenComplaint }: NotificationsScreenProps) {
  const { notifications, markNotificationRead, markAllNotificationsRead, t } =
    useCivicStore();
  const [activeTab, setActiveTab] = useState<NotifTab>('all');
  const [selectedNotif, setSelectedNotif] = useState<NotificationItem | null>(null);

  const filtered = useMemo(() => {
    if (activeTab === 'all') return notifications;
    return notifications.filter((n) => n.type === activeTab);
  }, [notifications, activeTab]);

  const handleOpenNotification = async (item: NotificationItem) => {
    setSelectedNotif(item);
    if (!item.isRead) {
      await markNotificationRead(item.id);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.heading}>{t.notifications.title}</Text>
          <Pressable onPress={markAllNotificationsRead} hitSlop={8}>
            <Text style={styles.markAllText}>{t.notifications.markAllRead}</Text>
          </Pressable>
        </View>

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          <Pressable
            onPress={() => setActiveTab('all')}
            style={[styles.tabPill, activeTab === 'all' ? styles.tabActive : styles.tabInactive]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'all' ? styles.tabTextActive : styles.tabTextInactive,
              ]}
            >
              {t.notifications.all} ({notifications.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('complaint_update')}
            style={[
              styles.tabPill,
              activeTab === 'complaint_update' ? styles.tabActive : styles.tabInactive,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'complaint_update'
                  ? styles.tabTextActive
                  : styles.tabTextInactive,
              ]}
            >
              {t.notifications.complaintUpdates}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('official_announcement')}
            style={[
              styles.tabPill,
              activeTab === 'official_announcement'
                ? styles.tabActive
                : styles.tabInactive,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'official_announcement'
                  ? styles.tabTextActive
                  : styles.tabTextInactive,
              ]}
            >
              {t.notifications.officialAlerts}
            </Text>
          </Pressable>
        </ScrollView>

        {/* Notification Feed */}
        <View style={styles.feed}>
          {filtered.length === 0 ? (
            <CivicCard style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>{t.notifications.allCaughtUp}</Text>
              <Text style={styles.emptySub}>
                No notifications in this category yet.
              </Text>
            </CivicCard>
          ) : (
            filtered.map((item) => {
              const IconComp = getNotificationIcon(item.iconName);
              const isAnnouncement = item.type === 'official_announcement';

              if (isAnnouncement) {
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleOpenNotification(item)}
                    style={({ pressed }) => [
                      styles.darkCard,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.iconCircleIce}>
                      <IconComp size={18} color={COLORS.onIceBlue} strokeWidth={2} />
                    </View>
                    <View style={styles.cardBody}>
                      <View style={styles.cardTopRow}>
                        <Text style={styles.darkTitle} numberOfLines={1}>
                          {item.title}
                        </Text>
                        <View style={styles.timeRow}>
                          {!item.isRead ? <View style={styles.unreadDotLight} /> : null}
                          <Text style={styles.darkTime}>{item.timeAgo}</Text>
                        </View>
                      </View>
                      <Text style={styles.darkMsg}>{item.message}</Text>
                    </View>
                  </Pressable>
                );
              }

              const isResolved = item.iconName === 'verified';
              return (
                <Pressable
                  key={item.id}
                  onPress={() => handleOpenNotification(item)}
                  style={({ pressed }) => [
                    styles.lightCard,
                    !item.isRead && styles.unreadBorder,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.iconCircle,
                      isResolved ? styles.iconCircleSuccess : styles.iconCircleIce,
                    ]}
                  >
                    <IconComp
                      size={18}
                      color={isResolved ? COLORS.onSuccessContainer : COLORS.onIceBlue}
                      strokeWidth={2}
                    />
                  </View>
                  <View style={styles.cardBody}>
                    <View style={styles.cardTopRow}>
                      <Text style={styles.lightTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <View style={styles.timeRow}>
                        {!item.isRead ? <View style={styles.unreadDotDark} /> : null}
                        <Text style={styles.lightTime}>{item.timeAgo}</Text>
                      </View>
                    </View>
                    <Text style={styles.lightMsg}>{item.message}</Text>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>

      <CivicModal
        visible={Boolean(selectedNotif)}
        onClose={() => setSelectedNotif(null)}
        title={selectedNotif?.title || ''}
        subtitle={
          selectedNotif
            ? `${selectedNotif.type === 'official_announcement' ? 'Official Civic Alert' : 'Complaint Update'} • ${selectedNotif.timeAgo}`
            : undefined
        }
      >
        {selectedNotif ? (
          <View style={styles.detailBody}>
            <Text style={styles.detailMessage}>{selectedNotif.message}</Text>
            {selectedNotif.complaintId ? (
              <CivicButton
                label={`Track ${selectedNotif.referenceId || 'Complaint'}`}
                onPress={() => {
                  const complaintId = selectedNotif.complaintId!;
                  setSelectedNotif(null);
                  onOpenComplaint(complaintId);
                }}
              />
            ) : (
              <CivicButton label="Close" onPress={() => setSelectedNotif(null)} />
            )}
          </View>
        ) : null}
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
    paddingTop: SPACING.xs,
  },
  heading: {
    ...TYPOGRAPHY.headlineLg,
    color: COLORS.lightOnSurface,
  },
  markAllText: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightSecondary,
  },
  tabsRow: {
    gap: SPACING.xs + 2,
  },
  tabPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADIUS.full,
  },
  tabActive: {
    backgroundColor: COLORS.iceBlue,
  },
  tabInactive: {
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
  },
  tabText: {
    ...TYPOGRAPHY.labelSm,
  },
  tabTextActive: {
    color: COLORS.onIceBlue,
  },
  tabTextInactive: {
    color: COLORS.lightOnSurface,
  },
  feed: {
    gap: SPACING.sm + 2,
  },
  lightCard: {
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm + 2,
    ...CARD_SHADOW,
  },
  unreadBorder: {
    borderColor: COLORS.inkBlack,
  },
  darkCard: {
    backgroundColor: COLORS.inkBlack,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm + 2,
    ...CARD_SHADOW,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleIce: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleSuccess: {
    backgroundColor: COLORS.successContainer,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  unreadDotDark: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.inkBlack,
  },
  unreadDotLight: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
  },
  lightTitle: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
    flex: 1,
  },
  lightTime: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  lightMsg: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  darkTitle: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.onInkBlack,
    flex: 1,
  },
  darkTime: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.iceBlue,
  },
  darkMsg: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.darkOnSurfaceVariant,
  },
  emptyCard: {
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.lg,
  },
  emptyTitle: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  emptySub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  detailBody: {
    gap: SPACING.md,
  },
  detailMessage: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.lightOnSurface,
  },
  pressed: {
    opacity: 0.88,
  },
});
