import React, { createContext, useContext, useState } from 'react';
import {
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  InvestigationStatus,
  LanguageCode,
  PortalNotification,
  PriorityLevel,
  RecurrenceAlertLevel,
  RecurringIssue,
} from '../types';
import {
  COMPLAINT_TEXT_TRANSLATIONS,
  DEPARTMENT_TRANSLATIONS,
  NOTIFICATION_TEXT_TRANSLATIONS,
  RECURRING_TEXT_TRANSLATIONS,
} from '../data/localizedDemoText';

const LANG_STORAGE_KEY = 'civicpulse_language';

export interface TranslationDict {
  // Brand & Shell
  appName: string;
  portalSubtitle: string;
  topbarSubtitle: string;
  demoModeBadge: string;
  liveApiBadge: string;
  demoBannerTitle: string;
  demoBannerText: string;
  demoBannerTag: string;
  liveBannerTitle: string;
  liveBannerText: string;

  // Sidebar
  navDashboard: string;
  navComplaints: string;
  navAssigned: string;
  navEvidence: string;
  navRecurring: string;
  navOverdue: string;
  navReports: string;
  navSettings: string;
  navLogout: string;
  notificationsTitle: string;
  complaintDetailsTitle: string;
  recurringDetailTitle: string;

  // Login
  signInTitle: string;
  signInSubtitle: string;
  loginHeroTitle: string;
  loginHeroBody: string;
  officerBadgeTag: string;
  officerBadgeDesc: string;
  officerChip: string;
  officialEmail: string;
  passwordLabel: string;
  signInButton: string;
  signingIn: string;
  emailError: string;
  passwordError: string;

  // Dashboard
  loadingDashboard: string;
  statAssigned: string;
  statPending: string;
  statInProgress: string;
  statResolved: string;
  statOverdue: string;
  statRecurring: string;
  awaitingFieldAction: string;
  activeAndVerification: string;
  verifiedClosures: string;
  slaBreached: string;
  recurrenceIntel: string;
  totalTracked: string;
  recurringAlerts: string;
  overdueAlerts: string;
  recentNotifications: string;
  viewAll: string;
  monitorSlas: string;
  inbox: string;
  noOverdueCurrently: string;
  complaintsByCategory: string;
  activeWardDist: string;
  aiPriorityBreakdown: string;
  urgencyClassLevels: string;
  monthlyResolutionTrend: string;
  reportedVsResolved: string;
  recentGrievances: string;
  recentGrievancesSub: string;
  openComplaintMgmt: string;
  viewDetails: string;
  unassigned: string;

  // Table Headers & Common
  colComplaintId: string;
  colTitle: string;
  colTitleCategory: string;
  colCategory: string;
  colLocation: string;
  colCitizenDate: string;
  colAiPriority: string;
  colDepartment: string;
  colOfficer: string;
  colStatus: string;
  colDeadline: string;
  colAction: string;
  colOverdueDays: string;
  back: string;
  all: string;
  save: string;
  cancel: string;
  due: string;

  // Complaints Page
  allMunicipalComplaints: string;
  assignedComplaintsQueue: string;
  showingGrievances: string;
  searchComplaintsPlaceholder: string;
  priorityFilterPrefix: string;
  noComplaintsMatch: string;

  // Complaint Detail
  complaintNotFound: string;
  backToComplaints: string;
  resolutionDeadlineLabel: string;
  citizenDescription: string;
  aiClassificationTitle: string;
  confidenceLabel: string;
  citizenPhotosTitle: string;
  locationMapTitle: string;
  departmentAndOfficer: string;
  departmentLabel: string;
  assignedOfficerLabel: string;
  pendingAssignment: string;
  duplicateComplaintsTitle: string;
  noDuplicates: string;
  recurrenceLinkTitle: string;
  recurrenceCountLabel: string;
  openRecurrenceInvestigation: string;
  noRecurrenceLinked: string;
  updateFieldStatus: string;
  permitStatusTransition: string;
  officerProgressNote: string;
  progressNotePlaceholder: string;
  saveStatusUpdate: string;
  updating: string;
  auditHistoryTitle: string;

  // Resolution Evidence
  evidencePolicyTitle: string;
  evidencePolicyBody: string;
  submitEvidenceTitle: string;
  submitEvidenceSubtitle: string;
  selectComplaintLabel: string;
  beforeRepairPhoto: string;
  afterRepairPhoto: string;
  citizenInitial: string;
  useDemoPhoto: string;
  uploadBeforePhoto: string;
  uploadAfterPhoto: string;
  resolutionDescription: string;
  resolutionDescPlaceholder: string;
  completionDate: string;
  supportingDocument: string;
  attachWorkOrder: string;
  requireCitizenConfirm: string;
  saveEvidenceBtn: string;
  submittingEvidence: string;
  evidencePreviewTitle: string;
  beforeLabel: string;
  afterLabel: string;
  submittedRecordsTitle: string;

  // Overdue Page
  overdueMonitoringTitle: string;
  overdueMonitoringSub: string;
  configureSla: string;
  applyPolicy: string;
  overdue1to3: string;
  overdue4to7: string;
  overdue7Plus: string;
  notifyAuthority: string;
  escalate: string;
  escalated: string;
  confirmEscalation: string;
  noOverdueBucket: string;

  // Recurring Issues
  recurrencePolicyTitle: string;
  recurrencePolicyBody: string;
  repeatedProblemsTitle: string;
  repeatedProblemsSub: string;
  completedLabel: string;
  markCompleted: string;
  takeAction: string;
  investigate: string;
  recordActionLabel: string;
  recordActionPlaceholder: string;
  saveAction: string;
  prevComplaintIds: string;
  newComplaintId: string;
  prevResolutionDate: string;
  newComplaintDate: string;
  actionTakenLabel: string;
  aiPatternInsight: string;
  prevBeforeLabel: string;
  prevRepairLabel: string;
  newRecurrenceLabel: string;
  noRepeatedMatch: string;
  backToRecurrenceMonitor: string;
  currentStatusLabel: string;
  timeUntilRecurrence: string;
  daysAfterClosure: string;
  evidenceComparisonTitle: string;
  investigationLogTitle: string;
  investigationStatusLabel: string;
  actionTakenInputLabel: string;
  addInvestigationNote: string;
  saveInvestigationUpdate: string;
  completeIssueHistory: string;

  // Reports
  reportsTitle: string;
  reportsSubtitle: string;
  printSavePdf: string;
  downloadCsv: string;
  deptSummaryTableTitle: string;
  report1Title: string;
  report1Desc: string;
  report2Title: string;
  report2Desc: string;
  report3Title: string;
  report3Desc: string;

  // Notifications
  notificationsHeading: string;
  notificationsSubtitle: string;
  markAllRead: string;
  markRead: string;
  noNotificationsCat: string;

  // Settings, Profile & Analytics
  settingsTitle: string;
  settingsSubtitle: string;
  tabProfile: string;
  tabAnalytics: string;
  tabLanguage: string;
  languageTitle: string;
  languageSubtitle: string;
  addProfilePicture: string;
  changePhoto: string;
  removePhoto: string;
  roleLabel: string;
  badgeLabel: string;
  emailLabel: string;
  jurisdictionLabel: string;
  contactPhoneLabel: string;
  updateContactBtn: string;
  editProfileBtn: string;
  fullNameLabel: string;
  designationLabel: string;
  departmentFieldLabel: string;
  saveProfileBtn: string;
  profileUpdatedMsg: string;
  officerCapabilitiesTitle: string;
  centralBackendTitle: string;
  last7Days: string;
  last30Days: string;
  last6Months: string;
  customRange: string;
  exportCsv: string;
  filteredComplaints: string;
  avgResolutionTime: string;
  recurringIssueShare: string;
  resolutionDurability: string;
  monthlyTrendsChart: string;
  deptWorkloadChart: string;
  priorityAndResolutionSplit: string;
  durabilityVsRecurrenceChart: string;
  mysuruHeatmapTitle: string;
  mysuruHeatmapSub: string;
}

const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: {
    appName: 'CivicPulse',
    portalSubtitle: 'Gov Officer Portal',
    topbarSubtitle: 'Mysuru Municipal Grievance Resolution & Recurrence Intelligence',
    demoModeBadge: 'Demo Mode (Mysuru)',
    liveApiBadge: 'Live API',
    demoBannerTitle: 'Simulated Demonstration Mode (Mysuru, Karnataka Data):',
    demoBannerText:
      'Central backend API is not reachable locally; actions persist in session state behind the REST service layer.',
    demoBannerTag: 'Demo Data Labelled',
    liveBannerTitle: 'Live Backend Connected:',
    liveBannerText: 'Displaying data synchronized with the central CivicPulse API.',

    navDashboard: 'Dashboard',
    navComplaints: 'Complaints',
    navAssigned: 'Assigned Complaints',
    navEvidence: 'Resolution Evidence',
    navRecurring: 'Recurring Issues',
    navOverdue: 'Overdue Complaints',
    navReports: 'Reports',
    navSettings: 'Settings',
    navLogout: 'Logout',
    notificationsTitle: 'Notifications & SLA Alerts',
    complaintDetailsTitle: 'Complaint Details & Audit Trail',
    recurringDetailTitle: 'Repeated Problem Investigation',

    signInTitle: 'Government Officer Sign In',
    signInSubtitle: 'Authenticate with your official municipal officer credentials.',
    loginHeroTitle: 'AI-Powered Public Grievance & Recurrence Governance',
    loginHeroBody:
      'Manage assigned civic complaints, upload field resolution evidence, track departmental SLAs, and resolve repeated infrastructure issues across Mysuru.',
    officerBadgeTag: 'Government Officer Access Only',
    officerBadgeDesc:
      'Authorized portal for Mysuru Municipal Government Officers. In production, credentials and tokens are verified server-side by the central API.',
    officerChip: 'Government Officer',
    officialEmail: 'Official Email ID',
    passwordLabel: 'Password',
    signInButton: 'Sign In to Officer Portal',
    signingIn: 'Authenticating...',
    emailError: 'Please enter a valid official Government Officer email address.',
    passwordError: 'Password must be at least 4 characters.',

    loadingDashboard: 'Loading CivicPulse Officer Dashboard...',
    statAssigned: 'Assigned Complaints',
    statPending: 'Pending',
    statInProgress: 'In Progress',
    statResolved: 'Resolved',
    statOverdue: 'Overdue',
    statRecurring: 'Recurring Issues',
    awaitingFieldAction: 'Awaiting field action',
    activeAndVerification: 'Active & verification',
    verifiedClosures: 'Verified closures',
    slaBreached: 'SLA deadline breached',
    recurrenceIntel: 'Recurrence Intelligence',
    totalTracked: 'total tracked',
    recurringAlerts: 'Recurring Issue Alerts',
    overdueAlerts: 'Overdue SLA Alerts',
    recentNotifications: 'Recent Notifications',
    viewAll: 'View All',
    monitorSlas: 'Monitor SLAs',
    inbox: 'Inbox',
    noOverdueCurrently: 'No overdue complaints currently.',
    complaintsByCategory: 'Complaints by Category',
    activeWardDist: 'Active Mysuru ward distribution',
    aiPriorityBreakdown: 'AI Priority Breakdown',
    urgencyClassLevels: 'Urgency classification levels',
    monthlyResolutionTrend: 'Monthly Resolution Trend',
    reportedVsResolved: 'Reported vs resolved volume',
    recentGrievances: 'Recent Grievance Queue',
    recentGrievancesSub: 'Latest civic reports routed across Mysuru municipal departments',
    openComplaintMgmt: 'Open Complaint Management',
    viewDetails: 'View Details',
    unassigned: 'Unassigned',

    colComplaintId: 'Complaint ID',
    colTitle: 'Complaint Title',
    colTitleCategory: 'Title & Category',
    colCategory: 'Category',
    colLocation: 'Location',
    colCitizenDate: 'Citizen Date',
    colAiPriority: 'AI Priority',
    colDepartment: 'Department',
    colOfficer: 'Officer',
    colStatus: 'Status',
    colDeadline: 'Deadline',
    colAction: 'Action',
    colOverdueDays: 'Overdue Days',
    back: 'Back',
    all: 'All',
    save: 'Save',
    cancel: 'Cancel',
    due: 'Due',

    allMunicipalComplaints: 'All Municipal Complaints',
    assignedComplaintsQueue: 'Assigned Complaints Queue',
    showingGrievances: 'Showing grievances',
    searchComplaintsPlaceholder: 'Search by Complaint ID, category, or location...',
    priorityFilterPrefix: 'Priority',
    noComplaintsMatch: 'No complaints match the current filter criteria.',

    complaintNotFound: 'Complaint Not Found',
    backToComplaints: 'Back to Complaints',
    resolutionDeadlineLabel: 'Resolution Deadline',
    citizenDescription: 'Citizen Complaint Description',
    aiClassificationTitle: 'AI Classification & Urgency Assessment',
    confidenceLabel: 'Confidence',
    citizenPhotosTitle: 'Uploaded Citizen Photographs',
    locationMapTitle: 'Complaint Geo-Location (Mysuru OpenStreetMap)',
    departmentAndOfficer: 'Department & Officer',
    departmentLabel: 'Department',
    assignedOfficerLabel: 'Assigned Officer',
    pendingAssignment: 'Pending Assignment',
    duplicateComplaintsTitle: 'Related Duplicate Complaints',
    noDuplicates: 'No duplicate reports linked.',
    recurrenceLinkTitle: 'CivicPulse Recurrence Link',
    recurrenceCountLabel: 'Recurrence Count',
    openRecurrenceInvestigation: 'Open Repeated Issue Details →',
    noRecurrenceLinked: 'No recurring civic issue linked to this complaint.',
    updateFieldStatus: 'Update Field Status',
    permitStatusTransition: 'Permit Status Transition',
    officerProgressNote: 'Officer Progress Note',
    progressNotePlaceholder: 'Add field inspection or work progress notes...',
    saveStatusUpdate: 'Save Status Update',
    updating: 'Updating...',
    auditHistoryTitle: 'Complaint Audit History',

    evidencePolicyTitle: 'Verification Policy:',
    evidencePolicyBody:
      'Uploading a repair photograph does not automatically guarantee permanent resolution. Complaints requiring confirmation enter Pending Verification, and CivicPulse monitors post-closure durability for repeated issues.',
    submitEvidenceTitle: 'Submit Field Resolution Evidence',
    submitEvidenceSubtitle: 'Attach before/after repair photographs and completion documentation.',
    selectComplaintLabel: 'Select Complaint',
    beforeRepairPhoto: 'Before Repair Photo',
    afterRepairPhoto: 'After Repair Photo',
    citizenInitial: 'Citizen / Initial',
    useDemoPhoto: 'Use Demo Repair Photo',
    uploadBeforePhoto: 'Upload Before Photo',
    uploadAfterPhoto: 'Upload After Photo',
    resolutionDescription: 'Resolution Description',
    resolutionDescPlaceholder: 'Describe repair materials, engineering steps taken, and site clearance...',
    completionDate: 'Completion Date',
    supportingDocument: 'Supporting Document (Optional)',
    attachWorkOrder: 'Attach Work Order / Inspection PDF',
    requireCitizenConfirm: 'Require Citizen Confirmation before permanent closure (moves complaint to Pending Verification)',
    saveEvidenceBtn: 'Save Resolution Evidence & Update Status',
    submittingEvidence: 'Submitting Evidence...',
    evidencePreviewTitle: 'Evidence Comparison Preview',
    beforeLabel: 'Before',
    afterLabel: 'After',
    submittedRecordsTitle: 'Submitted Resolution Records',

    overdueMonitoringTitle: 'Overdue SLA Monitoring',
    overdueMonitoringSub: 'Automatically compares each complaint deadline against today’s date.',
    configureSla: 'Configure SLA Deadlines',
    applyPolicy: 'Apply Policy',
    overdue1to3: 'Overdue 1–3 Days',
    overdue4to7: 'Overdue 4–7 Days',
    overdue7Plus: 'Overdue > 7 Days',
    notifyAuthority: 'Notify',
    escalate: 'Escalate',
    escalated: 'Escalated',
    confirmEscalation: 'Confirm Escalation',
    noOverdueBucket: 'No overdue complaints in this bucket.',

    recurrencePolicyTitle: 'CivicPulse Recurrence Intelligence — Repeated Problems Only',
    recurrencePolicyBody:
      'Shows only repeatedly registered civic problems where an issue returned after being marked resolved. Take action on the repeated problem, then mark it Completed.',
    repeatedProblemsTitle: 'Repeatedly Registered Problems',
    repeatedProblemsSub: 'Only civic issues that occurred more than once at the same location are listed here.',
    completedLabel: 'Completed',
    markCompleted: 'Mark Completed',
    takeAction: 'Take Action',
    investigate: 'Inspect',
    recordActionLabel: 'Record Action for',
    recordActionPlaceholder: 'Describe permanent fix (e.g., sub-base compaction & drain sealing)...',
    saveAction: 'Save Action',
    prevComplaintIds: 'Previous Complaint IDs',
    newComplaintId: 'New Complaint ID',
    prevResolutionDate: 'Previous Resolution Date',
    newComplaintDate: 'New Complaint Date',
    actionTakenLabel: 'Action Taken',
    aiPatternInsight: 'AI Pattern Insight',
    prevBeforeLabel: 'Prev Before',
    prevRepairLabel: 'Prev Repair Evidence',
    newRecurrenceLabel: 'New Recurrence',
    noRepeatedMatch: 'No repeated problems match this status filter.',
    backToRecurrenceMonitor: 'Back to Repeated Problems',
    currentStatusLabel: 'Current Status',
    timeUntilRecurrence: 'Time Until Recurrence',
    daysAfterClosure: 'days after closure',
    evidenceComparisonTitle: 'Previous vs. Current Evidence Comparison',
    investigationLogTitle: 'Action & Completion Log',
    investigationStatusLabel: 'Status',
    actionTakenInputLabel: 'Action Taken / Fix Summary',
    addInvestigationNote: 'Add Field Note',
    saveInvestigationUpdate: 'Save Update',
    completeIssueHistory: 'Complete Issue History',

    reportsTitle: 'Official Governance Reports & Audit Exports',
    reportsSubtitle: 'Generate structured CSV datasets or print-ready PDF departmental summaries.',
    printSavePdf: 'Print / Export PDF Summary',
    downloadCsv: 'Download CSV',
    deptSummaryTableTitle: 'Departmental SLA & Resolution Durability Summary (Print View)',
    report1Title: 'Municipal Grievance Register',
    report1Desc: 'Complete export of all complaints, AI triage priority, departments, officers, and SLA deadlines.',
    report2Title: 'Overdue & SLA Breach Report',
    report2Desc: 'Lists every unresolved complaint past its configured deadline with overdue day counts.',
    report3Title: 'Repeated Issues Audit',
    report3Desc: 'Tracks repeatedly registered civic problems, recurrence counts, and completion status.',

    notificationsHeading: 'Portal Notifications',
    notificationsSubtitle: 'Real-time alerts for new assignments, critical complaints, SLAs, and repeated issues.',
    markAllRead: 'Mark All as Read',
    markRead: 'Mark Read',
    noNotificationsCat: 'No notifications in this category.',

    settingsTitle: 'Portal Settings',
    settingsSubtitle: 'Manage your officer profile, analytics insights, and preferred language.',
    tabProfile: 'Profile',
    tabAnalytics: 'Analytics',
    tabLanguage: 'Language',
    languageTitle: 'Interface Language',
    languageSubtitle: 'Choose your preferred language across the Government Officer Portal.',
    addProfilePicture: 'Add Profile Picture',
    changePhoto: 'Change Photo',
    removePhoto: 'Remove',
    roleLabel: 'Role',
    badgeLabel: 'Badge / Employee ID',
    emailLabel: 'Official Email',
    jurisdictionLabel: 'Jurisdiction',
    contactPhoneLabel: 'Official Contact Phone',
    updateContactBtn: 'Update Contact Info',
    editProfileBtn: 'Edit Details',
    fullNameLabel: 'Full Name',
    designationLabel: 'Designation',
    departmentFieldLabel: 'Department',
    saveProfileBtn: 'Save Profile Details',
    profileUpdatedMsg: 'Officer profile details updated successfully.',
    officerCapabilitiesTitle: 'Government Officer Capabilities & API Status',
    centralBackendTitle: 'Central Backend Connection',
    last7Days: 'Last 7 Days',
    last30Days: 'Last 30 Days',
    last6Months: 'Last 6 Months',
    customRange: 'Custom Range',
    exportCsv: 'Export CSV',
    filteredComplaints: 'Filtered Complaints',
    avgResolutionTime: 'Avg Resolution Time',
    recurringIssueShare: 'Recurring Issue Share',
    resolutionDurability: 'Resolution Durability',
    monthlyTrendsChart: 'Monthly Complaint & Overdue Trends',
    deptWorkloadChart: 'Department-Wise Grievance Load',
    priorityAndResolutionSplit: 'Priority Distribution & Resolution Split',
    durabilityVsRecurrenceChart: 'Resolution Durability vs. Recurrence Percentage',
    mysuruHeatmapTitle: 'Mysuru Location-Based Grievance & Recurrence Heatmap',
    mysuruHeatmapSub: 'Larger circles indicate Critical priority or repeated problem hotspots across Mysuru wards.',
  },

  hi: {
    appName: 'सिविकपल्स',
    portalSubtitle: 'सरकारी अधिकारी पोर्टल',
    topbarSubtitle: 'मैसूरु नगर निगम शिकायत निवारण एवं पुनरावृत्ति विश्लेषण',
    demoModeBadge: 'डेमो मोड (मैसूरु)',
    liveApiBadge: 'लाइव API',
    demoBannerTitle: 'सिम्युलेटेड डेमो मोड (मैसूरु, कर्नाटक डेटा):',
    demoBannerText:
      'केंद्रीय बैकएंड API स्थानीय रूप से उपलब्ध नहीं है; सभी कार्य सत्र में सुरक्षित रहते हैं।',
    demoBannerTag: 'डेमो डेटा चिह्नित',
    liveBannerTitle: 'लाइव बैकएंड जुड़ा हुआ है:',
    liveBannerText: 'केंद्रीय सिविकपल्स API से सिंक किया गया डेटा प्रदर्शित हो रहा है।',

    navDashboard: 'डैशबोर्ड',
    navComplaints: 'शिकायतें',
    navAssigned: 'सौंपी गई शिकायतें',
    navEvidence: 'समाधान साक्ष्य',
    navRecurring: 'दोहराई गई समस्याएँ',
    navOverdue: 'अतिदेय शिकायतें',
    navReports: 'रिपोर्ट',
    navSettings: 'सेटिंग्स',
    navLogout: 'लॉग आउट',
    notificationsTitle: 'सूचनाएँ एवं SLA अलर्ट',
    complaintDetailsTitle: 'शिकायत विवरण एवं ऑडिट इतिहास',
    recurringDetailTitle: 'दोहराई गई समस्या जांच',

    signInTitle: 'सरकारी अधिकारी लॉगिन',
    signInSubtitle: 'अपने आधिकारिक नगर निगम अधिकारी विवरण के साथ साइन इन करें।',
    loginHeroTitle: 'एआई-सक्षम जन शिकायत एवं पुनरावृत्ति प्रबंधन',
    loginHeroBody:
      'सौंपी गई नागरिक शिकायतों का प्रबंधन करें, समाधान साक्ष्य अपलोड करें, SLA ट्रैक करें और मैसूरु में दोहराई जाने वाली समस्याओं का स्थायी समाधान करें।',
    officerBadgeTag: 'केवल सरकारी अधिकारी प्रवेश',
    officerBadgeDesc:
      'मैसूरु नगर निगम के सरकारी अधिकारियों के लिए अधिकृत पोर्टल। उत्पादन में टोकन और अनुमतियाँ बैकएंड द्वारा सत्यापित होती हैं।',
    officerChip: 'सरकारी अधिकारी',
    officialEmail: 'आधिकारिक ईमेल आईडी',
    passwordLabel: 'पासवर्ड',
    signInButton: 'अधिकारी पोर्टल में साइन इन करें',
    signingIn: 'सत्यापन हो रहा है...',
    emailError: 'कृपया एक मान्य सरकारी अधिकारी ईमेल पता दर्ज करें।',
    passwordError: 'पासवर्ड कम से कम 4 अक्षरों का होना चाहिए।',

    loadingDashboard: 'सिविकपल्स अधिकारी डैशबोर्ड लोड हो रहा है...',
    statAssigned: 'सौंपी गई शिकायतें',
    statPending: 'लंबित',
    statInProgress: 'प्रगति पर',
    statResolved: 'समाधानित',
    statOverdue: 'अतिदेय',
    statRecurring: 'दोहराई गई समस्याएँ',
    awaitingFieldAction: 'क्षेत्रीय कार्रवाई की प्रतीक्षा',
    activeAndVerification: 'सक्रिय एवं सत्यापन',
    verifiedClosures: 'सत्यापित समापन',
    slaBreached: 'SLA समयसीमा समाप्त',
    recurrenceIntel: 'पुनरावृत्ति विश्लेषण',
    totalTracked: 'कुल ट्रैक की गईं',
    recurringAlerts: 'दोहराई गई समस्या अलर्ट',
    overdueAlerts: 'अतिदेय SLA अलर्ट',
    recentNotifications: 'हाल की सूचनाएँ',
    viewAll: 'सभी देखें',
    monitorSlas: 'SLA देखें',
    inbox: 'इनबॉक्स',
    noOverdueCurrently: 'वर्तमान में कोई अतिदेय शिकायत नहीं है।',
    complaintsByCategory: 'श्रेणी के अनुसार शिकायतें',
    activeWardDist: 'मैसूरु वार्ड वितरण',
    aiPriorityBreakdown: 'AI प्राथमिकता विभाजन',
    urgencyClassLevels: 'तात्कालिकता वर्गीकरण स्तर',
    monthlyResolutionTrend: 'मासिक समाधान प्रवृत्ति',
    reportedVsResolved: 'दर्ज बनाम समाधानित शिकायतें',
    recentGrievances: 'हाल की शिकायत सूची',
    recentGrievancesSub: 'मैसूरु नगर निगम विभागों की नवीनतम शिकायतें',
    openComplaintMgmt: 'शिकायत प्रबंधन खोलें',
    viewDetails: 'विवरण देखें',
    unassigned: 'असौंपा गया',

    colComplaintId: 'शिकायत आईडी',
    colTitle: 'शिकायत शीर्षक',
    colTitleCategory: 'शीर्षक एवं श्रेणी',
    colCategory: 'श्रेणी',
    colLocation: 'स्थान',
    colCitizenDate: 'नागरिक तिथि',
    colAiPriority: 'AI प्राथमिकता',
    colDepartment: 'विभाग',
    colOfficer: 'अधिकारी',
    colStatus: 'स्थिति',
    colDeadline: 'समयसीमा',
    colAction: 'कार्रवाई',
    colOverdueDays: 'अतिदेय दिन',
    back: 'वापस',
    all: 'सभी',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    due: 'अंतिम तिथि',

    allMunicipalComplaints: 'सभी नगर निगम शिकायतें',
    assignedComplaintsQueue: 'सौंपी गई शिकायतों की सूची',
    showingGrievances: 'प्रदर्शित शिकायतें',
    searchComplaintsPlaceholder: 'शिकायत आईडी, श्रेणी या स्थान से खोजें...',
    priorityFilterPrefix: 'प्राथमिकता',
    noComplaintsMatch: 'वर्तमान फ़िल्टर से कोई शिकायत मेल नहीं खाती।',

    complaintNotFound: 'शिकायत नहीं मिली',
    backToComplaints: 'शिकायतों पर वापस जाएँ',
    resolutionDeadlineLabel: 'समाधान समयसीमा',
    citizenDescription: 'नागरिक शिकायत विवरण',
    aiClassificationTitle: 'AI वर्गीकरण एवं तात्कालिकता मूल्यांकन',
    confidenceLabel: 'विश्वास स्तर',
    citizenPhotosTitle: 'नागरिक द्वारा अपलोड की गई तस्वीरें',
    locationMapTitle: 'शिकायत स्थान मानचित्र (मैसूरु OpenStreetMap)',
    departmentAndOfficer: 'विभाग एवं अधिकारी',
    departmentLabel: 'विभाग',
    assignedOfficerLabel: 'नियुक्त अधिकारी',
    pendingAssignment: 'नियुक्ति लंबित',
    duplicateComplaintsTitle: 'संबंधित डुप्लिकेट शिकायतें',
    noDuplicates: 'कोई डुप्लिकेट शिकायत लिंक नहीं है।',
    recurrenceLinkTitle: 'सिविकपल्स पुनरावृत्ति लिंक',
    recurrenceCountLabel: 'पुनरावृत्ति संख्या',
    openRecurrenceInvestigation: 'दोहराई गई समस्या का विवरण खोलें →',
    noRecurrenceLinked: 'इस शिकायत से कोई दोहराई गई समस्या नहीं जुड़ी है।',
    updateFieldStatus: 'क्षेत्रीय स्थिति अपडेट करें',
    permitStatusTransition: 'अनुमत स्थिति परिवर्तन',
    officerProgressNote: 'अधिकारी प्रगति नोट',
    progressNotePlaceholder: 'निरीक्षण या कार्य प्रगति नोट जोड़ें...',
    saveStatusUpdate: 'स्थिति सहेजें',
    updating: 'अपडेट हो रहा है...',
    auditHistoryTitle: 'शिकायत ऑडिट इतिहास',

    evidencePolicyTitle: 'सत्यापन नीति:',
    evidencePolicyBody:
      'मरम्मत फोटो अपलोड करने से स्थायी समाधान की पुष्टि स्वतः नहीं होती। पुष्टि आवश्यक होने पर शिकायत लंबित सत्यापन में जाती है और सिविकपल्स दोहराव की निगरानी करता है।',
    submitEvidenceTitle: 'समाधान साक्ष्य जमा करें',
    submitEvidenceSubtitle: 'मरम्मत से पहले और बाद की तस्वीरें तथा विवरण जोड़ें।',
    selectComplaintLabel: 'शिकायत चुनें',
    beforeRepairPhoto: 'मरम्मत से पहले की फोटो',
    afterRepairPhoto: 'मरम्मत के बाद की फोटो',
    citizenInitial: 'नागरिक / प्रारंभिक',
    useDemoPhoto: 'डेमो मरम्मत फोटो उपयोग करें',
    uploadBeforePhoto: 'पहले की फोटो अपलोड करें',
    uploadAfterPhoto: 'बाद की फोटो अपलोड करें',
    resolutionDescription: 'समाधान विवरण',
    resolutionDescPlaceholder: 'उपयोग की गई सामग्री, मरम्मत चरण और स्थल सफाई का विवरण लिखें...',
    completionDate: 'पूर्ण होने की तिथि',
    supportingDocument: 'सहायक दस्तावेज़ (वैकल्पिक)',
    attachWorkOrder: 'कार्य आदेश / निरीक्षण PDF संलग्न करें',
    requireCitizenConfirm: 'स्थायी समापन से पहले नागरिक पुष्टि आवश्यक करें (स्थिति लंबित सत्यापन होगी)',
    saveEvidenceBtn: 'साक्ष्य सहेजें और स्थिति अपडेट करें',
    submittingEvidence: 'जमा हो रहा है...',
    evidencePreviewTitle: 'साक्ष्य तुलना पूर्वावलोकन',
    beforeLabel: 'पहले',
    afterLabel: 'बाद में',
    submittedRecordsTitle: 'जमा किए गए समाधान अभिलेख',

    overdueMonitoringTitle: 'अतिदेय SLA निगरानी',
    overdueMonitoringSub: 'प्रत्येक शिकायत की समयसीमा की आज की तिथि से स्वतः तुलना करता है।',
    configureSla: 'SLA समयसीमा सेट करें',
    applyPolicy: 'नीति लागू करें',
    overdue1to3: '1–3 दिन अतिदेय',
    overdue4to7: '4–7 दिन अतिदेय',
    overdue7Plus: '7 से अधिक दिन अतिदेय',
    notifyAuthority: 'सूचित करें',
    escalate: 'आगे बढ़ाएँ',
    escalated: 'आगे बढ़ाया गया',
    confirmEscalation: 'पुष्टि करें',
    noOverdueBucket: 'इस श्रेणी में कोई अतिदेय शिकायत नहीं है।',

    recurrencePolicyTitle: 'सिविकपल्स पुनरावृत्ति — केवल बार-बार दर्ज समस्याएँ',
    recurrencePolicyBody:
      'यहाँ केवल वे समस्याएँ दिखती हैं जो समाधान के बाद फिर से दर्ज की गई हैं। कार्रवाई दर्ज करें और फिर इसे पूर्ण (Completed) चिह्नित करें।',
    repeatedProblemsTitle: 'बार-बार दर्ज की गई समस्याएँ',
    repeatedProblemsSub: 'केवल एक ही स्थान पर एक से अधिक बार दर्ज हुई समस्याएँ यहाँ दिखाई जाती हैं।',
    completedLabel: 'पूर्ण',
    markCompleted: 'पूर्ण चिह्नित करें',
    takeAction: 'कार्रवाई करें',
    investigate: 'जांच करें',
    recordActionLabel: 'कार्रवाई दर्ज करें:',
    recordActionPlaceholder: 'स्थायी सुधार का विवरण लिखें...',
    saveAction: 'कार्रवाई सहेजें',
    prevComplaintIds: 'पिछली शिकायत आईडी',
    newComplaintId: 'नई शिकायत आईडी',
    prevResolutionDate: 'पिछली समाधान तिथि',
    newComplaintDate: 'नई शिकायत तिथि',
    actionTakenLabel: 'की गई कार्रवाई',
    aiPatternInsight: 'AI पैटर्न विश्लेषण',
    prevBeforeLabel: 'पिछली स्थिति',
    prevRepairLabel: 'पिछला मरम्मत साक्ष्य',
    newRecurrenceLabel: 'नई पुनरावृत्ति',
    noRepeatedMatch: 'इस फ़िल्टर से कोई दोहराई गई समस्या नहीं मिली।',
    backToRecurrenceMonitor: 'दोहराई गई समस्याओं पर वापस जाएँ',
    currentStatusLabel: 'वर्तमान स्थिति',
    timeUntilRecurrence: 'पुनरावृत्ति अंतराल',
    daysAfterClosure: 'दिन बाद फिर दर्ज',
    evidenceComparisonTitle: 'पिछले बनाम वर्तमान साक्ष्य की तुलना',
    investigationLogTitle: 'कार्रवाई एवं पूर्णता लॉग',
    investigationStatusLabel: 'स्थिति',
    actionTakenInputLabel: 'की गई कार्रवाई / सुधार सारांश',
    addInvestigationNote: 'क्षेत्रीय नोट जोड़ें',
    saveInvestigationUpdate: 'अपडेट सहेजें',
    completeIssueHistory: 'संपूर्ण समस्या इतिहास',

    reportsTitle: 'आधिकारिक रिपोर्ट एवं ऑडिट निर्यात',
    reportsSubtitle: 'CSV डेटासेट डाउनलोड करें या PDF के रूप में प्रिंट करें।',
    printSavePdf: 'प्रिंट / PDF सहेजें',
    downloadCsv: 'CSV डाउनलोड करें',
    deptSummaryTableTitle: 'विभागीय SLA एवं स्थायित्व सारांश (प्रिंट दृश्य)',
    report1Title: 'नगर निगम शिकायत रजिस्टर',
    report1Desc: 'सभी शिकायतों, AI प्राथमिकता, विभाग, अधिकारी और समयसीमा का पूर्ण निर्यात।',
    report2Title: 'अतिदेय एवं SLA उल्लंघन रिपोर्ट',
    report2Desc: 'निर्धारित समयसीमा पार कर चुकी सभी अनसुलझी शिकायतों की सूची।',
    report3Title: 'दोहराई गई समस्याओं का ऑडिट',
    report3Desc: 'बार-बार दर्ज हुई समस्याओं, संख्या और पूर्ण स्थिति का विवरण।',

    notificationsHeading: 'पोर्टल सूचनाएँ',
    notificationsSubtitle: 'नई नियुक्तियों, गंभीर शिकायतों, SLA और दोहराई गई समस्याओं के अलर्ट।',
    markAllRead: 'सभी को पढ़ा हुआ चिह्नित करें',
    markRead: 'पढ़ा हुआ चिह्नित करें',
    noNotificationsCat: 'इस श्रेणी में कोई सूचना नहीं है।',

    settingsTitle: 'पोर्टल सेटिंग्स',
    settingsSubtitle: 'अपनी अधिकारी प्रोफ़ाइल, विश्लेषण और पसंदीदा भाषा प्रबंधित करें।',
    tabProfile: 'प्रोफ़ाइल',
    tabAnalytics: 'विश्लेषण',
    tabLanguage: 'भाषा',
    languageTitle: 'पोर्टल भाषा',
    languageSubtitle: 'सरकारी अधिकारी पोर्टल के लिए अपनी पसंदीदा भाषा चुनें।',
    addProfilePicture: 'प्रोफ़ाइल फ़ोटो जोड़ें',
    changePhoto: 'फ़ोटो बदलें',
    removePhoto: 'हटाएँ',
    roleLabel: 'भूमिका',
    badgeLabel: 'बैज / कर्मचारी आईडी',
    emailLabel: 'आधिकारिक ईमेल',
    jurisdictionLabel: 'कार्यक्षेत्र',
    contactPhoneLabel: 'आधिकारिक फ़ोन नंबर',
    updateContactBtn: 'संपर्क जानकारी अपडेट करें',
    editProfileBtn: 'विवरण संपादित करें',
    fullNameLabel: 'पूरा नाम',
    designationLabel: 'पदनाम',
    departmentFieldLabel: 'विभाग',
    saveProfileBtn: 'प्रोफ़ाइल विवरण सहेजें',
    profileUpdatedMsg: 'अधिकारी प्रोफ़ाइल विवरण सफलतापूर्वक अपडेट हो गया।',
    officerCapabilitiesTitle: 'सरकारी अधिकारी अधिकार एवं API स्थिति',
    centralBackendTitle: 'केंद्रीय बैकएंड कनेक्शन',
    last7Days: 'पिछले 7 दिन',
    last30Days: 'पिछले 30 दिन',
    last6Months: 'पिछले 6 महीने',
    customRange: 'कस्टम अवधि',
    exportCsv: 'CSV निर्यात करें',
    filteredComplaints: 'चयनित शिकायतें',
    avgResolutionTime: 'औसत समाधान समय',
    recurringIssueShare: 'दोहराई गई समस्या प्रतिशत',
    resolutionDurability: 'समाधान स्थायित्व',
    monthlyTrendsChart: 'मासिक शिकायत एवं अतिदेय प्रवृत्ति',
    deptWorkloadChart: 'विभाग के अनुसार शिकायत भार',
    priorityAndResolutionSplit: 'प्राथमिकता एवं समाधान विभाजन',
    durabilityVsRecurrenceChart: 'समाधान स्थायित्व बनाम पुनरावृत्ति दर',
    mysuruHeatmapTitle: 'मैसूरु स्थान-आधारित शिकायत हीटमैप',
    mysuruHeatmapSub: 'बड़े वृत्त गंभीर प्राथमिकता या बार-बार होने वाली समस्याओं के केंद्र दिखाते हैं।',
  },

  kn: {
    appName: 'ಸಿವಿಕ್‌ಪಲ್ಸ್',
    portalSubtitle: 'ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ ಪೋರ್ಟಲ್',
    topbarSubtitle: 'ಮೈಸೂರು ಪುರಸಭೆ ದೂರು ಪರಿಹಾರ ಮತ್ತು ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆಗಳ ವಿಶ್ಲೇಷಣೆ',
    demoModeBadge: 'ಡೆಮೊ ಮೋಡ್ (ಮೈಸೂರು)',
    liveApiBadge: 'ಲೈವ್ API',
    demoBannerTitle: 'ಸಿಮ್ಯುಲೇಟೆಡ್ ಡೆಮೊ ಮೋಡ್ (ಮೈಸೂರು, ಕರ್ನಾಟಕ ಡೇಟಾ):',
    demoBannerText:
      'ಕೇಂದ್ರ ಬ್ಯಾಕೆಂಡ್ API ಸ್ಥಳೀಯವಾಗಿ ಲಭ್ಯವಿಲ್ಲ; ನಿಮ್ಮ ಕ್ರಿಯೆಗಳು ಸೆಷನ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತವೆ.',
    demoBannerTag: 'ಡೆಮೊ ಡೇಟಾ',
    liveBannerTitle: 'ಲೈವ್ ಬ್ಯಾಕೆಂಡ್ ಸಂಪರ್ಕಿತವಾಗಿದೆ:',
    liveBannerText: 'ಕೇಂದ್ರ ಸಿವಿಕ್‌ಪಲ್ಸ್ API ನಿಂದ ಡೇಟಾ ಪ್ರದರ್ಶಿಸಲಾಗುತ್ತಿದೆ.',

    navDashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    navComplaints: 'ದೂರುಗಳು',
    navAssigned: 'ನಿಯೋಜಿತ ದೂರುಗಳು',
    navEvidence: 'ಪರಿಹಾರ ಸಾಕ್ಷ್ಯ',
    navRecurring: 'ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆಗಳು',
    navOverdue: 'ಅವಧಿ ಮೀರಿದ ದೂರುಗಳು',
    navReports: 'ವರದಿಗಳು',
    navSettings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    navLogout: 'ಲಾಗ್ ಔಟ್',
    notificationsTitle: 'ಸೂಚನೆಗಳು ಮತ್ತು SLA ಎಚ್ಚರಿಕೆಗಳು',
    complaintDetailsTitle: 'ದೂರು ವಿವರ ಮತ್ತು ಆಡಿಟ್ ಇತಿಹಾಸ',
    recurringDetailTitle: 'ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆ ಪರಿಶೀಲನೆ',

    signInTitle: 'ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ ಲಾಗಿನ್',
    signInSubtitle: 'ನಿಮ್ಮ ಅಧಿಕೃತ ಪುರಸಭೆ ಅಧಿಕಾರಿ ವಿವರಗಳೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    loginHeroTitle: 'AI-ಆಧಾರಿತ ಸಾರ್ವಜನಿಕ ದೂರು ಮತ್ತು ಮರುಕಳಿಕೆ ನಿರ್ವಹಣೆ',
    loginHeroBody:
      'ನಿಯೋಜಿತ ದೂರುಗಳನ್ನು ನಿರ್ವಹಿಸಿ, ಪರಿಹಾರ ಸಾಕ್ಷ್ಯವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, SLA ಟ್ರ್ಯಾಕ್ ಮಾಡಿ ಮತ್ತು ಮೈಸೂರಿನಲ್ಲಿ ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆಗಳನ್ನು ಶಾಶ್ವತವಾಗಿ ಬಗೆಹರಿಸಿ.',
    officerBadgeTag: 'ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ ಪ್ರವೇಶ ಮಾತ್ರ',
    officerBadgeDesc:
      'ಮೈಸೂರು ಪುರಸಭೆ ಸರ್ಕಾರಿ ಅಧಿಕಾರಿಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಪೋರ್ಟಲ್. ಉತ್ಪಾದನೆಯಲ್ಲಿ ಟೋಕನ್‌ಗಳನ್ನು ಸರ್ವರ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ.',
    officerChip: 'ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ',
    officialEmail: 'ಅಧಿಕೃತ ಇಮೇಲ್ ಐಡಿ',
    passwordLabel: 'ಪಾಸ್‌ವರ್ಡ್',
    signInButton: 'ಅಧಿಕಾರಿ ಪೋರ್ಟಲ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
    signingIn: 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    emailError: 'ದಯವಿಟ್ಟು ಮಾನ್ಯ ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.',
    passwordError: 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 4 ಅಕ್ಷರಗಳಾಗಿರಬೇಕು.',

    loadingDashboard: 'ಸಿವಿಕ್‌ಪಲ್ಸ್ ಅಧಿಕಾರಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    statAssigned: 'ನಿಯೋಜಿತ ದೂರುಗಳು',
    statPending: 'ಬಾಕಿ ಇರುವ',
    statInProgress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    statResolved: 'ಪರಿಹರಿಸಲಾಗಿದೆ',
    statOverdue: 'ಅವಧಿ ಮೀರಿದೆ',
    statRecurring: 'ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆಗಳು',
    awaitingFieldAction: 'ಕ್ಷೇತ್ರ ಕ್ರಮಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ',
    activeAndVerification: 'ಸಕ್ರಿಯ ಮತ್ತು ಪರಿಶೀಲನೆ',
    verifiedClosures: 'ಪರಿಶೀಲಿತ ಮುಕ್ತಾಯ',
    slaBreached: 'SLA ಗಡುವು ಮೀರಿದೆ',
    recurrenceIntel: 'ಮರುಕಳಿಕೆ ಬುದ್ಧಿಮತ್ತೆ',
    totalTracked: 'ಒಟ್ಟು ದಾಖಲಾದವು',
    recurringAlerts: 'ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆ ಎಚ್ಚರಿಕೆಗಳು',
    overdueAlerts: 'ಅವಧಿ ಮೀರಿದ SLA ಎಚ್ಚರಿಕೆಗಳು',
    recentNotifications: 'ಇತ್ತೀಚಿನ ಸೂಚನೆಗಳು',
    viewAll: 'ಎಲ್ಲಾ ನೋಡಿ',
    monitorSlas: 'SLA ನೋಡಿ',
    inbox: 'ಇನ್‌ಬಾಕ್ಸ್',
    noOverdueCurrently: 'ಪ್ರಸ್ತುತ ಅವಧಿ ಮೀರಿದ ದೂರುಗಳಿಲ್ಲ.',
    complaintsByCategory: 'ವರ್ಗದ ಪ್ರಕಾರ ದೂರುಗಳು',
    activeWardDist: 'ಮೈಸೂರು ವಾರ್ಡ್ ವಿತರಣೆ',
    aiPriorityBreakdown: 'AI ಆದ್ಯತೆ ವಿಭಜನೆ',
    urgencyClassLevels: 'ತುರ್ತು ವರ್ಗೀಕರಣ ಮಟ್ಟಗಳು',
    monthlyResolutionTrend: 'ಮಾಸಿಕ ಪರಿಹಾರ ಪ್ರವೃತ್ತಿ',
    reportedVsResolved: 'ದಾಖಲಾದ ಮತ್ತು ಪರಿಹರಿಸಿದ ದೂರುಗಳು',
    recentGrievances: 'ಇತ್ತೀಚಿನ ದೂರುಗಳ ಪಟ್ಟಿ',
    recentGrievancesSub: 'ಮೈಸೂರು ಪುರಸಭೆ ಇಲಾಖೆಗಳಿಗೆ ಬಂದ ಇತ್ತೀಚಿನ ದೂರುಗಳು',
    openComplaintMgmt: 'ದೂರು ನಿರ್ವಹಣೆ ತೆರೆಯಿರಿ',
    viewDetails: 'ವಿವರ ನೋಡಿ',
    unassigned: 'ನಿಯೋಜಿಸಿಲ್ಲ',

    colComplaintId: 'ದೂರು ಐಡಿ',
    colTitle: 'ದೂರು ಶೀರ್ಷಿಕೆ',
    colTitleCategory: 'ಶೀರ್ಷಿಕೆ ಮತ್ತು ವರ್ಗ',
    colCategory: 'ವರ್ಗ',
    colLocation: 'ಸ್ಥಳ',
    colCitizenDate: 'ನಾಗರಿಕ ದಿನಾಂಕ',
    colAiPriority: 'AI ಆದ್ಯತೆ',
    colDepartment: 'ಇಲಾಖೆ',
    colOfficer: 'ಅಧಿಕಾರಿ',
    colStatus: 'ಸ್ಥಿತಿ',
    colDeadline: 'ಗಡುವು',
    colAction: 'ಕ್ರಮ',
    colOverdueDays: 'ಮೀರಿದ ದಿನಗಳು',
    back: 'ಹಿಂದೆ',
    all: 'ಎಲ್ಲಾ',
    save: 'ಉಳಿಸಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    due: 'ಗಡುವು',

    allMunicipalComplaints: 'ಎಲ್ಲಾ ಪುರಸಭೆ ದೂರುಗಳು',
    assignedComplaintsQueue: 'ನಿಯೋಜಿತ ದೂರುಗಳ ಪಟ್ಟಿ',
    showingGrievances: 'ತೋರಿಸುತ್ತಿರುವ ದೂರುಗಳು',
    searchComplaintsPlaceholder: 'ದೂರು ಐಡಿ, ವರ್ಗ ಅಥವಾ ಸ್ಥಳದಿಂದ ಹುಡುಕಿ...',
    priorityFilterPrefix: 'ಆದ್ಯತೆ',
    noComplaintsMatch: 'ಪ್ರಸ್ತುತ ಫಿಲ್ಟರ್‌ಗೆ ಯಾವುದೇ ದೂರುಗಳು ಹೊಂದಿಕೆಯಾಗಿಲ್ಲ.',

    complaintNotFound: 'ದೂರು ಕಂಡುಬಂದಿಲ್ಲ',
    backToComplaints: 'ದೂರುಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
    resolutionDeadlineLabel: 'ಪರಿಹಾರ ಗಡುವು',
    citizenDescription: 'ನಾಗರಿಕ ದೂರು ವಿವರಣೆ',
    aiClassificationTitle: 'AI ವರ್ಗೀಕರಣ ಮತ್ತು ತುರ್ತು ಮೌಲ್ಯಮಾಪನ',
    confidenceLabel: 'ವಿಶ್ವಾಸಾರ್ಹತೆ',
    citizenPhotosTitle: 'ನಾಗರಿಕರು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಫೋಟೋಗಳು',
    locationMapTitle: 'ದೂರು ಸ್ಥಳ ನಕ್ಷೆ (ಮೈಸೂರು OpenStreetMap)',
    departmentAndOfficer: 'ಇಲಾಖೆ ಮತ್ತು ಅಧಿಕಾರಿ',
    departmentLabel: 'ಇಲಾಖೆ',
    assignedOfficerLabel: 'ನಿಯೋಜಿತ ಅಧಿಕಾರಿ',
    pendingAssignment: 'ನಿಯೋಜನೆ ಬಾಕಿ ಇದೆ',
    duplicateComplaintsTitle: 'ಸಂಬಂಧಿತ ನಕಲಿ ದೂರುಗಳು',
    noDuplicates: 'ಯಾವುದೇ ನಕಲಿ ದೂರುಗಳಿಲ್ಲ.',
    recurrenceLinkTitle: 'ಸಿವಿಕ್‌ಪಲ್ಸ್ ಮರುಕಳಿಕೆ ಲಿಂಕ್',
    recurrenceCountLabel: 'ಮರುಕಳಿಕೆ ಸಂಖ್ಯೆ',
    openRecurrenceInvestigation: 'ಮರುಕಳಿಸಿದ ಸಮಸ್ಯೆ ವಿವರ ತೆರೆಯಿರಿ →',
    noRecurrenceLinked: 'ಈ ದೂರಿಗೆ ಯಾವುದೇ ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆ ಲಿಂಕ್ ಆಗಿಲ್ಲ.',
    updateFieldStatus: 'ಕ್ಷೇತ್ರ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಿ',
    permitStatusTransition: 'ಸ್ಥಿತಿ ಬದಲಾವಣೆ',
    officerProgressNote: 'ಅಧಿಕಾರಿ ಪ್ರಗತಿ ಟಿಪ್ಪಣಿ',
    progressNotePlaceholder: 'ಪರಿಶೀಲನೆ ಅಥವಾ ಕೆಲಸದ ಪ್ರಗತಿ ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ...',
    saveStatusUpdate: 'ಸ್ಥಿತಿ ಉಳಿಸಿ',
    updating: 'ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ...',
    auditHistoryTitle: 'ದೂರು ಆಡಿಟ್ ಇತಿಹಾಸ',

    evidencePolicyTitle: 'ಪರಿಶೀಲನಾ ನೀತಿ:',
    evidencePolicyBody:
      'ದುರಸ್ತಿ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡುವುದರಿಂದ ಶಾಶ್ವತ ಪರಿಹಾರ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ದೃಢೀಕರಿಸಲ್ಪಡುವುದಿಲ್ಲ. ದೃಢೀಕರಣ ಅಗತ್ಯವಿದ್ದರೆ ದೂರು ಪರಿಶೀಲನೆ ಬಾಕಿ ಸ್ಥಿತಿಗೆ ಹೋಗುತ್ತದೆ.',
    submitEvidenceTitle: 'ಪರಿಹಾರ ಸಾಕ್ಷ್ಯ ಸಲ್ಲಿಸಿ',
    submitEvidenceSubtitle: 'ದುರಸ್ತಿಗೆ ಮುನ್ನ ಮತ್ತು ನಂತರದ ಫೋಟೋಗಳು ಹಾಗೂ ವಿವರಗಳನ್ನು ಸೇರಿಸಿ.',
    selectComplaintLabel: 'ದೂರು ಆಯ್ಕೆಮಾಡಿ',
    beforeRepairPhoto: 'ದುರಸ್ತಿಗೆ ಮುನ್ನಿನ ಫೋಟೋ',
    afterRepairPhoto: 'ದುರಸ್ತಿ ನಂತರದ ಫೋಟೋ',
    citizenInitial: 'ನಾಗರಿಕ / ಆರಂಭಿಕ',
    useDemoPhoto: 'ಡೆಮೊ ದುರಸ್ತಿ ಫೋಟೋ ಬಳಸಿ',
    uploadBeforePhoto: 'ಮುನ್ನಿನ ಫೋಟೋ ಅಪ್‌ಲೋಡ್',
    uploadAfterPhoto: 'ನಂತರದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್',
    resolutionDescription: 'ಪರಿಹಾರ ವಿವರಣೆ',
    resolutionDescPlaceholder: 'ಬಳಸಿದ ಸಾಮಗ್ರಿ, ದುರಸ್ತಿ ಹಂತಗಳು ಮತ್ತು ಸ್ಥಳ ಶುಚಿಗೊಳಿಸುವಿಕೆಯನ್ನು ವಿವರಿಸಿ...',
    completionDate: 'ಪೂರ್ಣಗೊಂಡ ದಿನಾಂಕ',
    supportingDocument: 'ಬೆಂಬಲ ದಾಖಲೆ (ಐಚ್ಛಿಕ)',
    attachWorkOrder: 'ಕೆಲಸದ ಆದೇಶ / ಪರಿಶೀಲನೆ PDF ಲಗತ್ತಿಸಿ',
    requireCitizenConfirm: 'ಶಾಶ್ವತ ಮುಕ್ತಾಯದ ಮೊದಲು ನಾಗರಿಕ ದೃಢೀಕರಣ ಅಗತ್ಯವಿದೆ',
    saveEvidenceBtn: 'ಸಾಕ್ಷ್ಯ ಉಳಿಸಿ ಮತ್ತು ಸ್ಥಿತಿ ನವೀಕರಿಸಿ',
    submittingEvidence: 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...',
    evidencePreviewTitle: 'ಸಾಕ್ಷ್ಯ ಹೋಲಿಕೆ ಪೂರ್ವವೀಕ್ಷಣೆ',
    beforeLabel: 'ಮುನ್ನ',
    afterLabel: 'ನಂತರ',
    submittedRecordsTitle: 'ಸಲ್ಲಿಸಿದ ಪರಿಹಾರ ದಾಖಲೆಗಳು',

    overdueMonitoringTitle: 'ಅವಧಿ ಮೀರಿದ SLA ಮೇಲ್ವಿಚಾರಣೆ',
    overdueMonitoringSub: 'ಪ್ರತಿ ದೂರಿನ ಗಡುವನ್ನು ಇಂದಿನ ದಿನಾಂಕದೊಂದಿಗೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಹೋಲಿಸುತ್ತದೆ.',
    configureSla: 'SLA ಗಡುವು ಹೊಂದಿಸಿ',
    applyPolicy: 'ನೀತಿ ಅನ್ವಯಿಸಿ',
    overdue1to3: '1–3 ದಿನ ಮೀರಿದೆ',
    overdue4to7: '4–7 ದಿನ ಮೀರಿದೆ',
    overdue7Plus: '7 ದಿನಗಳಿಗಿಂತ ಹೆಚ್ಚು',
    notifyAuthority: 'ಸೂಚಿಸಿ',
    escalate: 'ಮೇಲ್ದರ್ಜೆಗೇರಿಸಿ',
    escalated: 'ಮೇಲ್ದರ್ಜೆಗೇರಿಸಲಾಗಿದೆ',
    confirmEscalation: 'ದೃಢೀಕರಿಸಿ',
    noOverdueBucket: 'ಈ ವಿಭಾಗದಲ್ಲಿ ಅವಧಿ ಮೀರಿದ ದೂರುಗಳಿಲ್ಲ.',

    recurrencePolicyTitle: 'ಸಿವಿಕ್‌ಪಲ್ಸ್ ಮರುಕಳಿಕೆ — ಪುನರಾವರ್ತಿತ ಸಮಸ್ಯೆಗಳು ಮಾತ್ರ',
    recurrencePolicyBody:
      'ಪರಿಹರಿಸಿದ ನಂತರ ಮತ್ತೆ ದಾಖಲಾದ ಪುನರಾವರ್ತಿತ ಸಮಸ್ಯೆಗಳು ಮಾತ್ರ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. ಕ್ರಮ ಕೈಗೊಂಡ ನಂತರ ಪೂರ್ಣಗೊಂಡಿದೆ (Completed) ಎಂದು ಗುರುತಿಸಿ.',
    repeatedProblemsTitle: 'ಪದೇ ಪದೇ ದಾಖಲಾದ ಸಮಸ್ಯೆಗಳು',
    repeatedProblemsSub: 'ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ಬಾರಿ ದಾಖಲಾದ ಸಮಸ್ಯೆಗಳು ಮಾತ್ರ ಇಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ.',
    completedLabel: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
    markCompleted: 'ಪೂರ್ಣಗೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಿ',
    takeAction: 'ಕ್ರಮ ಕೈಗೊಳ್ಳಿ',
    investigate: 'ಪರಿಶೀಲಿಸಿ',
    recordActionLabel: 'ಕ್ರಮ ದಾಖಲಿಸಿ:',
    recordActionPlaceholder: 'ಶಾಶ್ವತ ಪರಿಹಾರದ ವಿವರವನ್ನು ನಮೂದಿಸಿ...',
    saveAction: 'ಕ್ರಮ ಉಳಿಸಿ',
    prevComplaintIds: 'ಹಿಂದಿನ ದೂರು ಐಡಿಗಳು',
    newComplaintId: 'ಹೊಸ ದೂರು ಐಡಿ',
    prevResolutionDate: 'ಹಿಂದಿನ ಪರಿಹಾರ ದಿನಾಂಕ',
    newComplaintDate: 'ಹೊಸ ದೂರು ದಿನಾಂಕ',
    actionTakenLabel: 'ಕೈಗೊಂಡ ಕ್ರಮ',
    aiPatternInsight: 'AI ಮಾದರಿ ವಿಶ್ಲೇಷಣೆ',
    prevBeforeLabel: 'ಹಿಂದಿನ ಸ್ಥಿತಿ',
    prevRepairLabel: 'ಹಿಂದಿನ ದುರಸ್ತಿ ಸಾಕ್ಷ್ಯ',
    newRecurrenceLabel: 'ಹೊಸ ಮರುಕಳಿಕೆ',
    noRepeatedMatch: 'ಈ ಫಿಲ್ಟರ್‌ಗೆ ಯಾವುದೇ ಪುನರಾವರ್ತಿತ ಸಮಸ್ಯೆಗಳಿಲ್ಲ.',
    backToRecurrenceMonitor: 'ಪುನರಾವರ್ತಿತ ಸಮಸ್ಯೆಗಳಿಗೆ ಹಿಂತಿರುಗಿ',
    currentStatusLabel: 'ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ',
    timeUntilRecurrence: 'ಮರುಕಳಿಕೆ ಅಂತರ',
    daysAfterClosure: 'ದಿನಗಳ ನಂತರ ಮರುದಾಖಲೆ',
    evidenceComparisonTitle: 'ಹಿಂದಿನ ಮತ್ತು ಪ್ರಸ್ತುತ ಸಾಕ್ಷ್ಯ ಹೋಲಿಕೆ',
    investigationLogTitle: 'ಕ್ರಮ ಮತ್ತು ಪೂರ್ಣತಾ ಲಾಗ್',
    investigationStatusLabel: 'ಸ್ಥಿತಿ',
    actionTakenInputLabel: 'ಕೈಗೊಂಡ ಕ್ರಮ / ಪರಿಹಾರ ಸಾರಾಂಶ',
    addInvestigationNote: 'ಕ್ಷೇತ್ರ ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ',
    saveInvestigationUpdate: 'ನವೀಕರಣ ಉಳಿಸಿ',
    completeIssueHistory: 'ಸಂಪೂರ್ಣ ಸಮಸ್ಯೆ ಇತಿಹಾಸ',

    reportsTitle: 'ಅಧಿಕೃತ ವರದಿಗಳು ಮತ್ತು ಆಡಿಟ್ ರಫ್ತು',
    reportsSubtitle: 'CSV ಡೇಟಾಸೆಟ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ PDF ಆಗಿ ಮುದ್ರಿಸಿ.',
    printSavePdf: 'ಪ್ರಿಂಟ್ / PDF ಉಳಿಸಿ',
    downloadCsv: 'CSV ಡೌನ್‌ಲೋಡ್',
    deptSummaryTableTitle: 'ಇಲಾಖಾವಾರು SLA ಮತ್ತು ಬಾಳಿಕೆ ಸಾರಾಂಶ (ಪ್ರಿಂಟ್ ನೋಟ)',
    report1Title: 'ಪುರಸಭೆ ದೂರು ನೋಂದಣಿ',
    report1Desc: 'ಎಲ್ಲಾ ದೂರುಗಳು, AI ಆದ್ಯತೆ, ಇಲಾಖೆಗಳು, ಅಧಿಕಾರಿಗಳು ಮತ್ತು ಗಡುವುಗಳ ಸಂಪೂರ್ಣ ರಫ್ತು.',
    report2Title: 'ಅವಧಿ ಮೀರಿದ SLA ವರದಿ',
    report2Desc: 'ಗಡುವು ಮೀರಿದ ಎಲ್ಲಾ ಬಾಕಿ ದೂರುಗಳ ಪಟ್ಟಿ.',
    report3Title: 'ಪುನರಾವರ್ತಿತ ಸಮಸ್ಯೆಗಳ ಆಡಿಟ್',
    report3Desc: 'ಪದೇ ಪದೇ ದಾಖಲಾದ ಸಮಸ್ಯೆಗಳು ಮತ್ತು ಪೂರ್ಣಗೊಂಡ ಸ್ಥಿತಿಯ ವಿವರ.',

    notificationsHeading: 'ಪೋರ್ಟಲ್ ಸೂಚನೆಗಳು',
    notificationsSubtitle: 'ಹೊಸ ನಿಯೋಜನೆಗಳು, ತುರ್ತು ದೂರುಗಳು, SLA ಮತ್ತು ಮರುಕಳಿಕೆ ಎಚ್ಚರಿಕೆಗಳು.',
    markAllRead: 'ಎಲ್ಲವನ್ನು ಓದಿದೆ ಎಂದು ಗುರುತಿಸಿ',
    markRead: 'ಓದಿದೆ ಎಂದು ಗುರುತಿಸಿ',
    noNotificationsCat: 'ಈ ವರ್ಗದಲ್ಲಿ ಯಾವುದೇ ಸೂಚನೆಗಳಿಲ್ಲ.',

    settingsTitle: 'ಪೋರ್ಟಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    settingsSubtitle: 'ನಿಮ್ಮ ಅಧಿಕಾರಿ ಪ್ರೊಫೈಲ್, ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಭಾಷೆಯನ್ನು ನಿರ್ವಹಿಸಿ.',
    tabProfile: 'ಪ್ರೊಫೈಲ್',
    tabAnalytics: 'ವಿಶ್ಲೇಷಣೆ',
    tabLanguage: 'ಭಾಷೆ',
    languageTitle: 'ಪೋರ್ಟಲ್ ಭಾಷೆ',
    languageSubtitle: 'ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ ಪೋರ್ಟಲ್‌ಗಾಗಿ ನಿಮ್ಮ ಆದ್ಯತೆಯ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    addProfilePicture: 'ಪ್ರೊಫೈಲ್ ಫೋಟೋ ಸೇರಿಸಿ',
    changePhoto: 'ಫೋಟೋ ಬದಲಾಯಿಸಿ',
    removePhoto: 'ತೆಗೆದುಹಾಕಿ',
    roleLabel: 'ಪಾತ್ರ',
    badgeLabel: 'ಬ್ಯಾಡ್ಜ್ / ಉದ್ಯೋಗಿ ಐಡಿ',
    emailLabel: 'ಅಧಿಕೃತ ಇಮೇಲ್',
    jurisdictionLabel: 'ಕಾರ್ಯವ್ಯಾಪ್ತಿ',
    contactPhoneLabel: 'ಅಧಿಕೃತ ದೂರವಾಣಿ ಸಂಖ್ಯೆ',
    updateContactBtn: 'ಸಂಪರ್ಕ ಮಾಹಿತಿ ನವೀಕರಿಸಿ',
    editProfileBtn: 'ವಿವರಗಳನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ',
    fullNameLabel: 'ಪೂರ್ಣ ಹೆಸರು',
    designationLabel: 'ಹುದ್ದೆ',
    departmentFieldLabel: 'ಇಲಾಖೆ',
    saveProfileBtn: 'ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಉಳಿಸಿ',
    profileUpdatedMsg: 'ಅಧಿಕಾರಿ ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ.',
    officerCapabilitiesTitle: 'ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ ಹಕ್ಕುಗಳು ಮತ್ತು API ಸ್ಥಿತಿ',
    centralBackendTitle: 'ಕೇಂದ್ರ ಬ್ಯಾಕೆಂಡ್ ಸಂಪರ್ಕ',
    last7Days: 'ಕಳೆದ 7 ದಿನಗಳು',
    last30Days: 'ಕಳೆದ 30 ದಿನಗಳು',
    last6Months: 'ಕಳೆದ 6 ತಿಂಗಳು',
    customRange: 'ಕಸ್ಟಮ್ ಅವಧಿ',
    exportCsv: 'CSV ರಫ್ತು',
    filteredComplaints: 'ಆಯ್ದ ದೂರುಗಳು',
    avgResolutionTime: 'ಸರಾಸರಿ ಪರಿಹಾರ ಸಮಯ',
    recurringIssueShare: 'ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆ ಪ್ರಮಾಣ',
    resolutionDurability: 'ಪರಿಹಾರ ಬಾಳಿಕೆ',
    monthlyTrendsChart: 'ಮಾಸಿಕ ದೂರು ಮತ್ತು ಅವಧಿ ಮೀರಿದ ಪ್ರವೃತ್ತಿ',
    deptWorkloadChart: 'ಇಲಾಖಾವಾರು ದೂರು ಹೊರೆ',
    priorityAndResolutionSplit: 'ಆದ್ಯತೆ ಮತ್ತು ಪರಿಹಾರ ವಿಭಜನೆ',
    durabilityVsRecurrenceChart: 'ಪರಿಹಾರ ಬಾಳಿಕೆ vs ಮರುಕಳಿಕೆ ದರ',
    mysuruHeatmapTitle: 'ಮೈಸೂರು ಸ್ಥಳ-ಆಧಾರಿತ ದೂರು ಹೀಟ್‌ಮ್ಯಾಪ್',
    mysuruHeatmapSub: 'ದೊಡ್ಡ ವೃತ್ತಗಳು ತುರ್ತು ಆದ್ಯತೆ ಅಥವಾ ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆಗಳ ಕೇಂದ್ರಗಳನ್ನು ತೋರಿಸುತ್ತವೆ.',
  },
};

const STATUS_MAP: Record<LanguageCode, Record<ComplaintStatus, string>> = {
  en: {
    Pending: 'Pending',
    Assigned: 'Assigned',
    'In Progress': 'In Progress',
    'Pending Verification': 'Pending Verification',
    Resolved: 'Resolved',
    Overdue: 'Overdue',
    Escalated: 'Escalated',
  },
  hi: {
    Pending: 'लंबित',
    Assigned: 'नियुक्त',
    'In Progress': 'प्रगति पर',
    'Pending Verification': 'सत्यापन लंबित',
    Resolved: 'समाधानित',
    Overdue: 'अतिदेय',
    Escalated: 'आगे बढ़ाया गया',
  },
  kn: {
    Pending: 'ಬಾಕಿ ಇದೆ',
    Assigned: 'ನಿಯೋಜಿಸಲಾಗಿದೆ',
    'In Progress': 'ಪ್ರಗತಿಯಲ್ಲಿದೆ',
    'Pending Verification': 'ಪರಿಶೀಲನೆ ಬಾಕಿ',
    Resolved: 'ಪರಿಹರಿಸಲಾಗಿದೆ',
    Overdue: 'ಅವಧಿ ಮೀರಿದೆ',
    Escalated: 'ಮೇಲ್ದರ್ಜೆಗೇರಿದೆ',
  },
};

const PRIORITY_MAP: Record<LanguageCode, Record<PriorityLevel, string>> = {
  en: { High: 'High', Low: 'Low' },
  hi: { High: 'उच्च', Low: 'कम' },
  kn: { High: 'ಹೆಚ್ಚು', Low: 'ಕಡಿಮೆ' },
};

const CATEGORY_MAP: Record<LanguageCode, Record<ComplaintCategory, string>> = {
  en: {
    'Road Damage': 'Road Damage',
    'Garbage Accumulation': 'Garbage Accumulation',
    'Water Leakage': 'Water Leakage',
    'Drainage Problem': 'Drainage Problem',
    'Streetlight Failure': 'Streetlight Failure',
    'Public Infrastructure': 'Public Infrastructure',
  },
  hi: {
    'Road Damage': 'सड़क क्षति',
    'Garbage Accumulation': 'कचरा जमाव',
    'Water Leakage': 'पानी रिसाव',
    'Drainage Problem': 'नाली समस्या',
    'Streetlight Failure': 'स्ट्रीटलाइट खराबी',
    'Public Infrastructure': 'सार्वजनिक बुनियादी ढांचा',
  },
  kn: {
    'Road Damage': 'ರಸ್ತೆ ಹಾನಿ',
    'Garbage Accumulation': 'ಕಸ ಸಂಗ್ರಹಣೆ',
    'Water Leakage': 'ನೀರು ಸೋರಿಕೆ',
    'Drainage Problem': 'ಒಳಚರಂಡಿ ಸಮಸ್ಯೆ',
    'Streetlight Failure': 'ಬೀದಿ ದೀಪ ದೋಷ',
    'Public Infrastructure': 'ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ',
  },
};

const INVESTIGATION_MAP: Record<LanguageCode, Record<InvestigationStatus, string>> = {
  en: {
    'Pending Review': 'Pending Review',
    'Under Investigation': 'Under Investigation',
    Completed: 'Completed',
  },
  hi: {
    'Pending Review': 'समीक्षा लंबित',
    'Under Investigation': 'जांच जारी',
    Completed: 'पूर्ण',
  },
  kn: {
    'Pending Review': 'ಪರಿಶೀಲನೆ ಬಾಕಿ',
    'Under Investigation': 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ',
    Completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
  },
};

const ALERT_MAP: Record<LanguageCode, Record<RecurrenceAlertLevel, string>> = {
  en: { Critical: 'Critical Alert', High: 'High Alert', Elevated: 'Elevated Alert' },
  hi: { Critical: 'गंभीर अलर्ट', High: 'उच्च अलर्ट', Elevated: 'मध्यम अलर्ट' },
  kn: { Critical: 'ತುರ್ತು ಎಚ್ಚರಿಕೆ', High: 'ಹೆಚ್ಚಿನ ಎಚ್ಚರಿಕೆ', Elevated: 'ಗಮನಾರ್ಹ ಎಚ್ಚರಿಕೆ' },
};

export const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string; nativeLabel: string }> = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
];

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDict;
  translateStatus: (status: ComplaintStatus) => string;
  translatePriority: (priority: PriorityLevel) => string;
  translateCategory: (category: ComplaintCategory) => string;
  translateInvestigationStatus: (status: InvestigationStatus) => string;
  translateAlertLevel: (level: RecurrenceAlertLevel) => string;
  localizeDepartment: (deptName: string) => string;
  localizeComplaint: (complaint: Complaint) => Complaint;
  localizeRecurringIssue: (issue: RecurringIssue) => RecurringIssue;
  localizeNotification: (notif: PortalNotification) => PortalNotification;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode | null;
      if (saved === 'en' || saved === 'hi' || saved === 'kn') {
        return saved;
      }
    } catch {
      return 'en';
    }
    return 'en';
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage failure
    }
  };

  const localizeDepartment = (deptName: string) =>
    DEPARTMENT_TRANSLATIONS[language][deptName] || deptName;

  const localizeComplaint = (complaint: Complaint): Complaint => {
    const tr = COMPLAINT_TEXT_TRANSLATIONS[language][complaint.id];
    return {
      ...complaint,
      title: tr?.title || complaint.title,
      location: tr?.location || complaint.location,
      ward: tr?.ward || complaint.ward,
      description: tr?.description || complaint.description,
      aiClassification: tr?.aiClassification || complaint.aiClassification,
      aiUrgencyExplanation: tr?.aiUrgencyExplanation || complaint.aiUrgencyExplanation,
      assignedDepartment: localizeDepartment(complaint.assignedDepartment),
    };
  };

  const localizeRecurringIssue = (issue: RecurringIssue): RecurringIssue => {
    const tr = RECURRING_TEXT_TRANSLATIONS[language][issue.civicIssueId];
    return {
      ...issue,
      title: tr?.title || issue.title,
      location: tr?.location || issue.location,
      ward: tr?.ward || issue.ward,
      aiPatternSummary: tr?.aiPatternSummary || issue.aiPatternSummary,
      departmentName: localizeDepartment(issue.departmentName),
    };
  };

  const localizeNotification = (notif: PortalNotification): PortalNotification => {
    const tr = NOTIFICATION_TEXT_TRANSLATIONS[language][notif.id];
    return {
      ...notif,
      title: tr?.title || notif.title,
      message: tr?.message || notif.message,
    };
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        translateStatus: (s) => STATUS_MAP[language][s] || s,
        translatePriority: (p) => PRIORITY_MAP[language][p] || p,
        translateCategory: (c) => CATEGORY_MAP[language][c] || c,
        translateInvestigationStatus: (s) => INVESTIGATION_MAP[language][s] || s,
        translateAlertLevel: (l) => ALERT_MAP[language][l] || l,
        localizeDepartment,
        localizeComplaint,
        localizeRecurringIssue,
        localizeNotification,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
