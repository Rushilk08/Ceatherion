import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_NOTIFICATIONS } from '../constants/mockData';
import { Complaint, NotificationItem } from '../types/civic';
import { apiFetch, getAuthToken } from './apiConfig';
import { STORAGE_KEYS } from './storageKeys';

export const notificationService = {
  async loadNotifications(): Promise<NotificationItem[]> {
    try {
      const token = await getAuthToken();
      if (token) {
        const res = await apiFetch<{ notifications: any[] }>('/notifications');
        if (Array.isArray(res.notifications)) {
          const mapped: NotificationItem[] = res.notifications.map((n) => ({
            id: n.id,
            type: 'complaint_update',
            title: n.title,
            message: n.message,
            timeAgo: 'Recent',
            timestampIso: n.created_at || new Date().toISOString(),
            isRead: Boolean(n.is_read),
            complaintId: n.complaint_id || undefined,
            iconName: 'assignment',
          }));
          await this.saveNotifications(mapped);
          return mapped;
        }
      }
    } catch {
      // Fall back to local notifications when backend is offline
    }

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
    try {
      const token = await getAuthToken();
      if (token) {
        await apiFetch(`/notifications/${id}/read`, { method: 'PATCH' });
      }
    } catch {
      // ignore offline error
    }
    const items = await this.loadNotifications();
    const updated = items.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    await this.saveNotifications(updated);
    return updated;
  },

  async markAllAsRead(): Promise<NotificationItem[]> {
    try {
      const token = await getAuthToken();
      if (token) {
        await apiFetch('/notifications/read-all', { method: 'PATCH' });
      }
    } catch {
      // ignore offline error
    }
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
      message: `${complaint.title} queued for ${complaint.department}.`,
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
