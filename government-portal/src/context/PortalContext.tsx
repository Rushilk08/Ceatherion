import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AnalyticsSummary,
  Complaint,
  ComplaintStatus,
  Department,
  InvestigationStatus,
  Officer,
  PortalNotification,
  RecurringIssue,
  ResolutionEvidence,
  SlaConfig,
} from '../types';
import { portalService } from '../services/portalService';
import { DEFAULT_SLA_CONFIG } from '../data/mockMysuruData';
import { useAuth } from './AuthContext';

interface PortalContextValue {
  complaints: Complaint[];
  officers: Officer[];
  departments: Department[];
  recurringIssues: RecurringIssue[];
  notifications: PortalNotification[];
  analytics: AnalyticsSummary | null;
  slaConfig: SlaConfig;
  isLoading: boolean;
  error: string | null;
  isDemoMode: boolean;
  lastSyncedAt: string;
  refreshAll: () => Promise<void>;
  assignComplaint: (
    complaintId: string,
    payload: { departmentId: string; officerId: string; deadline: string; notes?: string },
    actorName: string
  ) => Promise<void>;
  updateComplaintStatus: (
    complaintId: string,
    status: ComplaintStatus,
    actorName: string,
    notes?: string
  ) => Promise<void>;
  submitEvidence: (
    complaintId: string,
    payload: Omit<ResolutionEvidence, 'id' | 'submittedAt' | 'verificationStatus'>,
    actorName: string
  ) => Promise<void>;
  reviewEvidence: (
    complaintId: string,
    decision: 'Approved' | 'Changes Requested',
    reviewNotes: string,
    reviewerName: string
  ) => Promise<void>;
  escalateComplaint: (
    complaintId: string,
    escalatedTo: string,
    reason: string,
    actorName: string
  ) => Promise<void>;
  notifyAuthorityOnOverdue: (complaintId: string, actorName: string) => Promise<void>;
  updateRecurringIssue: (
    civicIssueId: string,
    payload: {
      investigationStatus?: InvestigationStatus;
      note?: string;
      correctiveAction?: string;
      escalatedToAuthority?: boolean;
    },
    actorName: string,
    actorRole: string
  ) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => void;
  updateSlaConfig: (nextConfig: SlaConfig) => void;
}

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [recurringIssues, setRecurringIssues] = useState<RecurringIssue[]>([]);
  const [notifications, setNotifications] = useState<PortalNotification[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [slaConfig, setSlaConfig] = useState<SlaConfig>(DEFAULT_SLA_CONFIG);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(new Date().toISOString());

  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [
        complaintsRes,
        officersRes,
        departmentsRes,
        recurringRes,
        notificationsRes,
        analyticsRes,
      ] = await Promise.all([
        portalService.fetchComplaints(),
        portalService.fetchOfficers(),
        portalService.fetchDepartments(),
        portalService.fetchRecurringIssues(),
        portalService.fetchNotifications(),
        portalService.fetchAnalytics(),
      ]);

      setComplaints(complaintsRes.data);
      setOfficers(officersRes.data);
      setDepartments(departmentsRes.data);
      setRecurringIssues(recurringRes.data);
      setNotifications(notificationsRes.data);
      setAnalytics(analyticsRes.data);
      setIsDemoMode(
        !complaintsRes.fromBackend ||
          !officersRes.fromBackend ||
          !recurringRes.fromBackend
      );
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portal data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const demoFallbackEnabled =
      import.meta.env.MODE === 'test' ||
      import.meta.env.VITE_ENABLE_DEMO_FALLBACK !== 'false';
    if (!demoFallbackEnabled && !isAuthenticated) {
      setIsLoading(false);
      return;
    }
    refreshAll();
  }, [refreshAll, isAuthenticated, user?.id]);

  const assignComplaint = async (
    complaintId: string,
    payload: { departmentId: string; officerId: string; deadline: string; notes?: string },
    actorName: string
  ) => {
    await portalService.assignComplaint(complaintId, payload);

    const dept = departments.find((d) => d.id === payload.departmentId);
    const officer = officers.find((o) => o.id === payload.officerId);
    const prevComplaint = complaints.find((c) => c.id === complaintId);
    const isReassignment = Boolean(prevComplaint?.assignedOfficerId);

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        return {
          ...c,
          departmentId: payload.departmentId,
          assignedDepartment: dept?.name || c.assignedDepartment,
          assignedOfficerId: payload.officerId,
          assignedOfficerName: officer?.name || c.assignedOfficerName,
          deadline: payload.deadline,
          status: c.status === 'Pending' ? 'Assigned' : c.status,
          history: [
            ...c.history,
            {
              id: `H-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: actorName,
              role: 'Portal Coordinator',
              action: `${isReassignment ? 'Reassigned' : 'Assigned'} to ${officer?.name || payload.officerId} (${dept?.code || 'Dept'})`,
              notes: payload.notes,
            },
          ],
        };
      })
    );

    setOfficers((prev) =>
      prev.map((o) => {
        if (o.id === payload.officerId && o.id !== prevComplaint?.assignedOfficerId) {
          return {
            ...o,
            assignedCount: o.assignedCount + 1,
            pendingCount: o.pendingCount + 1,
          };
        }
        if (prevComplaint?.assignedOfficerId && o.id === prevComplaint.assignedOfficerId && o.id !== payload.officerId) {
          return {
            ...o,
            assignedCount: Math.max(0, o.assignedCount - 1),
            pendingCount: Math.max(0, o.pendingCount - 1),
          };
        }
        return o;
      })
    );

    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        type: 'assignment',
        title: `${isReassignment ? 'Complaint Reassigned' : 'New Assignment'}: ${complaintId}`,
        message: `${complaintId} assigned to ${officer?.name || 'Officer'} with deadline ${payload.deadline}.`,
        timestamp: new Date().toISOString(),
        read: false,
        relatedComplaintId: complaintId,
        targetRoles: ['officer'],
      },
      ...prev,
    ]);
  };

  const updateComplaintStatus = async (
    complaintId: string,
    status: ComplaintStatus,
    actorName: string,
    notes?: string
  ) => {
    await portalService.updateComplaintStatus(complaintId, { status, notes });

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        return {
          ...c,
          status,
          resolvedAt: status === 'Resolved' ? new Date().toISOString().split('T')[0] : c.resolvedAt,
          history: [
            ...c.history,
            {
              id: `H-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: actorName,
              role: 'Government Officer',
              action: `Status updated to ${status}`,
              notes,
            },
          ],
        };
      })
    );
  };

  const submitEvidence = async (
    complaintId: string,
    payload: Omit<ResolutionEvidence, 'id' | 'submittedAt' | 'verificationStatus'>,
    actorName: string
  ) => {
    await portalService.submitResolutionEvidence(complaintId, payload);

    const newEvidence: ResolutionEvidence = {
      ...payload,
      id: `EVD-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      verificationStatus: 'Pending Review',
    };

    const nextStatus: ComplaintStatus = payload.requiresCitizenConfirmation
      ? 'Pending Verification'
      : 'Resolved';

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        return {
          ...c,
          evidence: newEvidence,
          status: nextStatus,
          resolvedAt: nextStatus === 'Resolved' ? payload.completionDate : c.resolvedAt,
          history: [
            ...c.history,
            {
              id: `H-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: actorName,
              role: 'Government Officer',
              action:
                nextStatus === 'Pending Verification'
                  ? 'Uploaded resolution evidence (Pending Verification)'
                  : 'Uploaded resolution evidence & closed complaint',
              notes: payload.resolutionDescription,
            },
          ],
        };
      })
    );

    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        type: 'verification',
        title: `Resolution Evidence Submitted (${complaintId})`,
        message: `${actorName} uploaded before/after repair evidence. Status: ${nextStatus}.`,
        timestamp: new Date().toISOString(),
        read: false,
        relatedComplaintId: complaintId,
        targetRoles: ['officer'],
      },
      ...prev,
    ]);
  };

  const reviewEvidence = async (
    complaintId: string,
    decision: 'Approved' | 'Changes Requested',
    reviewNotes: string,
    reviewerName: string
  ) => {
    await portalService.reviewResolutionEvidence(complaintId, {
      decision,
      reviewNotes,
      reviewerName,
    });

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId || !c.evidence) return c;
        const nextStatus: ComplaintStatus = decision === 'Approved' ? 'Resolved' : 'In Progress';
        return {
          ...c,
          status: nextStatus,
          resolvedAt: decision === 'Approved' ? new Date().toISOString().split('T')[0] : undefined,
          evidence: {
            ...c.evidence,
            verificationStatus: decision,
            reviewedBy: reviewerName,
            reviewedAt: new Date().toISOString(),
            reviewNotes,
          },
          history: [
            ...c.history,
            {
              id: `H-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: reviewerName,
              role: 'Senior Authority',
              action: `Evidence Review: ${decision}`,
              notes: reviewNotes,
            },
          ],
        };
      })
    );
  };

  const escalateComplaint = async (
    complaintId: string,
    escalatedTo: string,
    reason: string,
    actorName: string
  ) => {
    await portalService.escalateComplaint(complaintId, { escalatedTo, reason });

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        return {
          ...c,
          status: 'Escalated',
          isEscalated: true,
          escalatedTo,
          escalationNotes: reason,
          history: [
            ...c.history,
            {
              id: `H-${Date.now()}`,
              timestamp: new Date().toISOString(),
              actor: actorName,
              role: 'Portal Escalation',
              action: `Escalated to ${escalatedTo}`,
              notes: reason,
            },
          ],
        };
      })
    );

    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        type: 'escalation',
        title: `Escalation Raised: ${complaintId}`,
        message: `Escalated to ${escalatedTo}. Reason: ${reason}`,
        timestamp: new Date().toISOString(),
        read: false,
        relatedComplaintId: complaintId,
        targetRoles: ['officer'],
      },
      ...prev,
    ]);
  };

  const notifyAuthorityOnOverdue = async (complaintId: string, actorName: string) => {
    const target = complaints.find((c) => c.id === complaintId);
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        type: 'overdue',
        title: `Senior Authority Alerted: ${complaintId}`,
        message: `${actorName} notified Senior Authority regarding overdue complaint "${target?.title || complaintId}" (${target?.assignedDepartment || ''}).`,
        timestamp: new Date().toISOString(),
        read: false,
        relatedComplaintId: complaintId,
        targetRoles: ['officer'],
      },
      ...prev,
    ]);
  };

  const updateRecurringIssue = async (
    civicIssueId: string,
    payload: {
      investigationStatus?: InvestigationStatus;
      note?: string;
      correctiveAction?: string;
      escalatedToAuthority?: boolean;
    },
    actorName: string,
    actorRole: string
  ) => {
    await portalService.updateRecurringInvestigation(civicIssueId, payload);

    setRecurringIssues((prev) =>
      prev.map((issue) => {
        if (issue.civicIssueId !== civicIssueId) return issue;
        const newNotes = [...issue.investigationNotes];
        if (payload.note || payload.investigationStatus || payload.correctiveAction) {
          newNotes.push({
            id: `INV-${Date.now()}`,
            timestamp: new Date().toISOString(),
            actor: actorName,
            role: actorRole,
            action: payload.investigationStatus
              ? `Status -> ${payload.investigationStatus}`
              : payload.correctiveAction
              ? 'Action Recorded'
              : 'Investigation Note Added',
            notes: payload.note || payload.correctiveAction,
          });
        }
        return {
          ...issue,
          investigationStatus: payload.investigationStatus ?? issue.investigationStatus,
          correctiveAction: payload.correctiveAction ?? issue.correctiveAction,
          investigationNotes: newNotes,
        };
      })
    );
  };

  const markNotificationRead = async (notificationId: string) => {
    await portalService.markNotificationRead(notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updateSlaConfig = (nextConfig: SlaConfig) => {
    setSlaConfig(nextConfig);
  };

  return (
    <PortalContext.Provider
      value={{
        complaints,
        officers,
        departments,
        recurringIssues,
        notifications,
        analytics,
        slaConfig,
        isLoading,
        error,
        isDemoMode,
        lastSyncedAt,
        refreshAll,
        assignComplaint,
        updateComplaintStatus,
        submitEvidence,
        reviewEvidence,
        escalateComplaint,
        notifyAuthorityOnOverdue,
        updateRecurringIssue,
        markNotificationRead,
        markAllNotificationsRead,
        updateSlaConfig,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used inside a PortalProvider');
  }
  return ctx;
}
