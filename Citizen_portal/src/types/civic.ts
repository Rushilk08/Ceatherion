export type ComplaintCategory =
  | 'Road and Infrastructure'
  | 'Sanitation'
  | 'Water Supply'
  | 'Electricity'
  | 'Public Safety'
  | 'Drainage'
  | 'Other';

export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'In Progress'
  | 'Resolved'
  | 'Rejected';

export interface TimelineEvent {
  id: string;
  status: ComplaintStatus;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
}

export interface Complaint {
  id: string;
  referenceId: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  department: string;
  location: string;
  ward: string;
  submittedDate: string;
  submittedAtIso: string;
  eta?: string;
  status: ComplaintStatus;
  assignedOfficer?: string;
  photos: string[];
  aiSummary: string;
  rating?: number;
  timeline: TimelineEvent[];
}

export interface GrievanceDraft {
  category: ComplaintCategory;
  description: string;
  location: string;
  ward: string;
  latitude?: number;
  longitude?: number;
  photos: string[];
  photoBase64?: string;
}

export interface CompletenessCheckItem {
  label: string;
  passed: boolean;
  detail: string;
}

export interface DuplicateMatch {
  hasDuplicate: boolean;
  matchedReferenceId?: string;
  matchedTitle?: string;
  distanceLabel: string;
  explanation: string;
}

export interface AIAnalysisResult {
  generatedTitle: string;
  suggestedCategory: ComplaintCategory;
  suggestedDepartment: string;
  departmentReasoning: string;
  routingUnit: string;
  routingReadiness: string;
  aiSummary: string;
  duplicateCheck: DuplicateMatch;
  completenessChecks: CompletenessCheckItem[];
  isComplete: boolean;
  analyzedAt: string;
}

export type NotificationCategory = 'complaint_update' | 'official_announcement';

export interface NotificationItem {
  id: string;
  type: NotificationCategory;
  title: string;
  message: string;
  timeAgo: string;
  timestampIso: string;
  isRead: boolean;
  complaintId?: string;
  referenceId?: string;
  badgeText?: string;
  iconName: 'engineering' | 'verified' | 'campaign' | 'assignment' | 'water' | 'info';
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  ward: string;
  isDefault: boolean;
}

export interface AccessibilitySettings {
  largeText: boolean;
  highContrastBadges: boolean;
  reduceMotion: boolean;
  biometricQuickSignIn: boolean;
}

export type AppLanguage = 'English' | 'Hindi' | 'Marathi' | 'Tamil' | 'Kannada';

export interface CitizenProfile {
  id: string;
  citizenId: string;
  fullName: string;
  firstName: string;
  phone: string;
  email: string;
  primaryAddress: string;
  ward: string;
  avatarUri?: string;
  language: AppLanguage;
  savedAddresses: SavedAddress[];
  accessibility: AccessibilitySettings;
}
