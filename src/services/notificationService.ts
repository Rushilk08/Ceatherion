import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_NOTIFICATIONS } from '../constants/mockData';
import { Complaint, NotificationItem } from '../types/civic';
import { STORAGE_KEYS } from './storageKeys';

export const notificationService = {
  async loadNotifications(): Promise<NotificationItem[]> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      if (!raw) {
        await AsyncStorage.setItem(
          STORAGE_KEYS.NOTIFICATIONS,
          JSON.stringify(INITIAL_NOTIFICATIONS)
        );
        return INITIAL_NOTIFICATIONS;
      }
      return JSON.parse(raw) as NotificationItem[];
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  },

  async saveNotifications(items: NotificationItem[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(items));
  },

  async markAsRead(id: string): Promise<NotificationItem[]> {
    const items = await this.loadNotifications();
    const updated = items.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    await this.saveNotifications(updated);
    return updated;
  },

  async markAllAsRead(): Promise<NotificationItem[]> {
    const items = await this.loadNotifications();
    const updated = items.map((n) => ({ ...n, isRead: true }));
    await this.saveNotifications(updated);
    return updated;
  },

  async addSubmissionNotification(complaint: Complaint): Promise<NotificationItem[]> {
    const items = await this.loadNotifications();
    const created: NotificationItem = {
      id: `notif-${Date.now()}`,
      type: 'complaint_update',
      title: `Complaint ${complaint.referenceId} Submitted`,
      message: `${complaint.title} queued for ${complaint.department} (local prototype record).`,
      timeAgo: 'Just now',
      timestampIso: new Date().toISOString(),
      isRead: false,
      complaintId: complaint.id,
      referenceId: complaint.referenceId,
      iconName: 'assignment',
    };
    const updated = [created, ...items];
    await this.saveNotifications(updated);
    return updated;
  },

  async removeNotificationsForComplaint(complaintId: string): Promise<NotificationItem[]> {
    const items = await this.loadNotifications();
    const updated = items.filter((n) => n.complaintId !== complaintId);
    await this.saveNotifications(updated);
    return updated;
  },
};
