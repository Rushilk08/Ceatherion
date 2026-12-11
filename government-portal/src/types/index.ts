export type UserRole = 'officer';

export type LanguageCode = 'en' | 'hi' | 'kn';

export type ComplaintStatus =
  | 'Pending'
  | 'Assigned'
  | 'In Progress'
  | 'Pending Verification'
  | 'Resolved'
  | 'Overdue'
  | 'Escalated';

export type PriorityLevel = 'High' | 'Low';

export type ComplaintCategory =
  | 'Road Damage'
  | 'Garbage Accumulation'
  | 'Water Leakage'
  | 'Drainage Problem'
  | 'Streetlight Failure'
  | 'Public Infrastructure';

export type InvestigationStatus =
  | 'Pending Review'
  | 'Under Investigation'
  | 'Completed';

export type RecurrenceAlertLevel = 'High' | 'Critical' | 'Elevated';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  departmentId: string;
  departmentName: string;
  designation: string;
  badgeNumber: string;
  jurisdiction: string;
  phone: string;
  avatarUrl?: string;
  isActive: boolean;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  headName: string;
  defaultSlaDays: number;
}

export interface Officer {
  id: string;
  name: string;
  designation: string;
  departmentId: string;
  departmentName: string;
  email: string;
  assignedCount: number;
  pendingCount: number;
  resolvedCount: number;
  avgResolutionHours: number;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  notes?: string;
}

export interface ResolutionEvidence {
  id: string;
  complaintId: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  resolutionDescription: string;
  completionDate: string;
  supportingDocName?: string;
  supportingDocUrl?: string;
  submittedBy: string;
  submittedAt: string;
  requiresCitizenConfirmation: boolean;
  verificationStatus: 'Pending Review' | 'Approved' | 'Changes Requested';
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  location: string;
  ward: string;
  latitude: number;
  longitude: number;
  citizenDate: string;
  aiPriority: PriorityLevel;
  aiClassification: string;
  aiConfidence: number;
  aiUrgencyExplanation: string;
  departmentId: string;
  assignedDepartment: string;
  assignedOfficerId: string | null;
  assignedOfficerName: string | null;
  status: ComplaintStatus;
  slaDays: number;
  deadline: string;
  resolvedAt?: string;
  citizenPhotos: string[];
  duplicateComplaintIds: string[];
  civicIssueId?: string;
  isRecurring?: boolean;
  isEscalated?: boolean;
  escalatedTo?: string;
  escalationNotes?: string;
  evidence?: ResolutionEvidence;
  history: HistoryEntry[];
}

export interface RecurringIssue {
  civicIssueId: string;
  title: string;
  category: ComplaintCategory;
  location: string;
  ward: string;
  latitude: number;
  longitude: number;
  previousComplaintIds: string[];
  newComplaintId: string;
  previousResolutionDate: string;
  newComplaintDate: string;
  daysBetweenResolutionAndRecurrence: number;
  recurrenceCount: number;
  departmentId: string;
  departmentName: string;
  assignedOfficerName: string;
  alertLevel: RecurrenceAlertLevel;
  investigationStatus: InvestigationStatus;
  aiPatternSummary: string;
  previousBeforePhoto: string;
  previousAfterPhoto: string;
  newComplaintPhoto: string;
  investigationNotes: HistoryEntry[];
  correctiveAction?: string;
  escalatedToAuthority?: boolean;
}

export type NotificationType =
  | 'assignment'
  | 'critical'
  | 'overdue'
  | 'recurrence'
  | 'verification'
  | 'escalation';

export interface PortalNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  relatedComplaintId?: string;
  relatedCivicIssueId?: string;
  targetRoles: UserRole[];
}

export interface AnalyticsSummary {
  monthlyTrends: Array<{
    month: string;
    reported: number;
    resolved: number;
    overdue: number;
    recurring: number;
  }>;
  departmentStats: Array<{
    department: string;
    total: number;
    resolved: number;
    pending: number;
    overdue: number;
    recurring: number;
    avgResolutionDays: number;
    durabilityRate: number;
  }>;
  categoryBreakdown: Array<{ name: string; count: number }>;
  priorityBreakdown: Array<{ name: PriorityLevel; count: number; color: string }>;
  durabilityTrend: Array<{ month: string; durabilityPct: number; recurrencePct: number }>;
  avgResolutionDays: number;
  recurrenceRatePct: number;
  durabilityRatePct: number;
}

export interface SlaConfig {
  High: number;
  Low: number;
}
