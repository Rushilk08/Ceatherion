import apiClient, { TOKEN_STORAGE_KEY } from './apiClient';
import {
  MOCK_ANALYTICS_BASE,
  MOCK_COMPLAINTS,
  MOCK_DEPARTMENTS,
  MOCK_NOTIFICATIONS,
  MOCK_OFFICERS,
  MOCK_RECURRING_ISSUES,
  MOCK_USERS,
} from '../data/mockMysuruData';
import {
  AnalyticsSummary,
  AuthUser,
  Complaint,
  ComplaintStatus,
  Department,
  InvestigationStatus,
  Officer,
  PortalNotification,
  RecurringIssue,
  ResolutionEvidence,
  UserRole,
} from '../types';
import { isComplaintOverdue } from '../utils/complaintUtils';

export interface BackendSyncResult<T> {
  data: T;
  fromBackend: boolean;
}

const ENABLE_DEMO_FALLBACK =
  import.meta.env.MODE === 'test' ||
  import.meta.env.VITE_ENABLE_DEMO_FALLBACK !== 'false';

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export const portalService = {
  async login(email: string, password: string, preferredRole?: UserRole): Promise<BackendSyncResult<{ user: AuthUser; token: string }>> {
    try {
      const res = await apiClient.post('/auth/login', { email, password, role: preferredRole });
      const { user, token } = res.data;
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      }
      return { data: { user, token }, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      const matched =
        MOCK_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ||
        (preferredRole ? MOCK_USERS.find((u) => u.role === preferredRole) : undefined);

      if (!matched) {
        throw new Error('Invalid government portal credentials.');
      }
      if (!password || password.trim().length < 4) {
        throw new Error('Password must be at least 4 characters.');
      }
      const demoToken = `demo-jwt-${matched.role}-${Date.now()}`;
      localStorage.setItem(TOKEN_STORAGE_KEY, demoToken);
      return { data: { user: cloneData(matched), token: demoToken }, fromBackend: false };
    }
  },

  logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  },

  async fetchComplaints(): Promise<BackendSyncResult<Complaint[]>> {
    try {
      const res = await apiClient.get('/complaints');
      return { data: res.data, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: cloneData(MOCK_COMPLAINTS), fromBackend: false };
    }
  },

  async fetchComplaintById(id: string): Promise<BackendSyncResult<Complaint | null>> {
    try {
      const res = await apiClient.get(`/complaints/${id}`);
      return { data: res.data, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      const found = MOCK_COMPLAINTS.find((c) => c.id === id) || null;
      return { data: found ? cloneData(found) : null, fromBackend: false };
    }
  },

  async fetchOfficers(): Promise<BackendSyncResult<Officer[]>> {
    try {
      const res = await apiClient.get('/officers');
      return { data: res.data, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: cloneData(MOCK_OFFICERS), fromBackend: false };
    }
  },

  async fetchDepartments(): Promise<BackendSyncResult<Department[]>> {
    try {
      const res = await apiClient.get('/departments');
      return { data: res.data, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: cloneData(MOCK_DEPARTMENTS), fromBackend: false };
    }
  },

  async fetchRecurringIssues(): Promise<BackendSyncResult<RecurringIssue[]>> {
    try {
      const res = await apiClient.get('/recurring-issues');
      return { data: res.data, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: cloneData(MOCK_RECURRING_ISSUES), fromBackend: false };
    }
  },

  async fetchOverdueComplaints(): Promise<BackendSyncResult<Complaint[]>> {
    try {
      const res = await apiClient.get('/overdue-complaints');
      return { data: res.data, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return {
        data: cloneData(MOCK_COMPLAINTS.filter((c) => isComplaintOverdue(c))),
        fromBackend: false,
      };
    }
  },

  async fetchNotifications(): Promise<BackendSyncResult<PortalNotification[]>> {
    try {
      const res = await apiClient.get('/notifications');
      const raw = Array.isArray(res.data) ? res.data : res.data?.notifications || [];
      const mapped: PortalNotification[] = raw.map((n: any) => ({
        id: n.id,
        type: n.type || 'assignment',
        title: n.title,
        message: n.message,
        timestamp: n.timestamp || n.created_at,
        read: typeof n.read === 'boolean' ? n.read : Boolean(n.is_read),
        relatedComplaintId: n.relatedComplaintId || n.incident_id,
        targetRoles: n.targetRoles || ['officer'],
      }));
      return { data: mapped, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: cloneData(MOCK_NOTIFICATIONS), fromBackend: false };
    }
  },

  async fetchAnalytics(): Promise<BackendSyncResult<AnalyticsSummary>> {
    try {
      const res = await apiClient.get('/analytics');
      return { data: res.data, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: cloneData(MOCK_ANALYTICS_BASE), fromBackend: false };
    }
  },

  async assignComplaint(
    complaintId: string,
    payload: {
      departmentId: string;
      officerId: string;
      deadline: string;
      notes?: string;
    }
  ): Promise<BackendSyncResult<{ ok: boolean }>> {
    try {
      await apiClient.put(`/complaints/${complaintId}/assign`, payload);
      return { data: { ok: true }, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: { ok: true }, fromBackend: false };
    }
  },

  async updateComplaintStatus(
    complaintId: string,
    payload: { status: ComplaintStatus; notes?: string }
  ): Promise<BackendSyncResult<{ ok: boolean }>> {
    try {
      await apiClient.put(`/complaints/${complaintId}/status`, payload);
      return { data: { ok: true }, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: { ok: true }, fromBackend: false };
    }
  },

  async submitResolutionEvidence(
    complaintId: string,
    payload: Omit<ResolutionEvidence, 'id' | 'submittedAt' | 'verificationStatus'>
  ): Promise<BackendSyncResult<{ ok: boolean }>> {
    try {
      await apiClient.post(`/complaints/${complaintId}/evidence`, payload);
      return { data: { ok: true }, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: { ok: true }, fromBackend: false };
    }
  },

  async reviewResolutionEvidence(
    complaintId: string,
    payload: {
      decision: 'Approved' | 'Changes Requested';
      reviewNotes: string;
      reviewerName: string;
    }
  ): Promise<BackendSyncResult<{ ok: boolean }>> {
    try {
      await apiClient.put(`/complaints/${complaintId}/status`, {
        status: payload.decision === 'Approved' ? 'Resolved' : 'In Progress',
        notes: payload.reviewNotes,
        evidenceDecision: payload.decision,
      });
      return { data: { ok: true }, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: { ok: true }, fromBackend: false };
    }
  },

  async escalateComplaint(
    complaintId: string,
    payload: { escalatedTo: string; reason: string }
  ): Promise<BackendSyncResult<{ ok: boolean }>> {
    try {
      await apiClient.put(`/complaints/${complaintId}/status`, {
        status: 'Escalated',
        notes: payload.reason,
        escalatedTo: payload.escalatedTo,
      });
      return { data: { ok: true }, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: { ok: true }, fromBackend: false };
    }
  },

  async updateRecurringInvestigation(
    civicIssueId: string,
    payload: {
      investigationStatus?: InvestigationStatus;
      note?: string;
      correctiveAction?: string;
      escalatedToAuthority?: boolean;
    }
  ): Promise<BackendSyncResult<{ ok: boolean }>> {
    try {
      await apiClient.put(`/recurring-issues/${civicIssueId}`, payload);
      return { data: { ok: true }, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: { ok: true }, fromBackend: false };
    }
  },

  async markNotificationRead(notificationId: string): Promise<BackendSyncResult<{ ok: boolean }>> {
    try {
      await apiClient.put(`/notifications/${notificationId}/read`);
      return { data: { ok: true }, fromBackend: true };
    } catch (err) {
      if (!ENABLE_DEMO_FALLBACK) throw err;
      return { data: { ok: true }, fromBackend: false };
    }
  },
};
