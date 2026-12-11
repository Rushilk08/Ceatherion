import {
  AnalyticsSummary,
  AuthUser,
  Complaint,
  Department,
  Officer,
  PortalNotification,
  RecurringIssue,
  SlaConfig,
} from '../types';

const isoDateOffset = (daysDelta: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysDelta);
  return date.toISOString();
};

const dateOnlyOffset = (daysDelta: number): string => {
  return isoDateOffset(daysDelta).split('T')[0];
};

/**
 * Generates clean, self-contained inline SVG illustrations for simulated Mysuru field evidence
 * so citizen uploads and officer before/after photos render reliably offline or in demo mode.
 */
const escapeXml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const makeSimulatedPhoto = (
  title: string,
  subtitle: string,
  bgTop: string,
  bgBottom: string,
  accent: string,
  tag: string
): string => {
  const safeTitle = escapeXml(title);
  const safeSubtitle = escapeXml(subtitle);
  const safeTag = escapeXml(tag);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBottom}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#g)"/>
    <rect x="0" y="230" width="640" height="170" fill="#334155" opacity="0.65"/>
    <line x1="0" y1="315" x2="640" y2="315" stroke="#e2e8f0" stroke-width="4" stroke-dasharray="28 18" opacity="0.6"/>
    <ellipse cx="320" cy="305" rx="95" ry="34" fill="${accent}" opacity="0.85"/>
    <rect x="24" y="20" width="240" height="30" rx="6" fill="#101E32" opacity="0.92"/>
    <text x="36" y="40" font-family="Inter,Arial,sans-serif" font-size="13" font-weight="600" fill="#ffffff">${safeTag}</text>
    <rect x="24" y="330" width="592" height="52" rx="8" fill="#0B1728" opacity="0.85"/>
    <text x="40" y="354" font-family="Inter,Arial,sans-serif" font-size="16" font-weight="600" fill="#ffffff">${safeTitle}</text>
    <text x="40" y="373" font-family="Inter,Arial,sans-serif" font-size="12" fill="#cbd5e1">${safeSubtitle} - Simulated Demo Imagery</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const DEMO_PHOTOS = {
  potholeBefore: makeSimulatedPhoto(
    'Road Cavity & Asphalt Deterioration',
    'Sayyaji Rao Road (Main Road), Mysuru',
    '#94a3b8',
    '#475569',
    '#1e293b',
    'CITIZEN UPLOAD • BEFORE'
  ),
  potholeAfter: makeSimulatedPhoto(
    'Cold-Mix Patch & Surface Leveling Completed',
    'Sayyaji Rao Road (Main Road), Mysuru',
    '#bae6fd',
    '#64748b',
    '#0d9488',
    'OFFICER EVIDENCE • AFTER'
  ),
  potholeRecurred: makeSimulatedPhoto(
    'Re-opened Pothole Depression Post Monsoon',
    'Sayyaji Rao Road (Main Road), Mysuru (10 Days Later)',
    '#cbd5e1',
    '#475569',
    '#dc2626',
    'NEW REPORT • CIV-1025'
  ),
  garbageBefore: makeSimulatedPhoto(
    'Uncollected Solid Waste Pileup',
    'Vijayanagar 2nd Stage, Mysuru',
    '#d9f99d',
    '#65a30d',
    '#a16207',
    'CITIZEN UPLOAD • BEFORE'
  ),
  waterLeakBefore: makeSimulatedPhoto(
    'Pressurized Distribution Pipe Leakage',
    'Bannimantap Main Circle, Mysuru',
    '#93c5fd',
    '#2563eb',
    '#0ea5e9',
    'CITIZEN UPLOAD • BEFORE'
  ),
  waterLeakAfter: makeSimulatedPhoto(
    'Pipe Joint Clamped & Valve Sealed',
    'Bannimantap Main Circle, Mysuru',
    '#a7f3d0',
    '#0f766e',
    '#0d9488',
    'OFFICER EVIDENCE • AFTER'
  ),
  drainageBefore: makeSimulatedPhoto(
    'Blocked Stormwater Drain & Overflow',
    'Kuvempunagar N Block, Mysuru',
    '#cbd5e1',
    '#334155',
    '#78350f',
    'CITIZEN UPLOAD • BEFORE'
  ),
  streetlightBefore: makeSimulatedPhoto(
    'Non-Functional High-Mast LED Pole',
    'Hebbal Industrial Ring Road, Mysuru',
    '#1e293b',
    '#0f172a',
    '#f59e0b',
    'CITIZEN UPLOAD • NIGHT'
  ),
};

export const DEFAULT_SLA_CONFIG: SlaConfig = {
  High: 3,
  Low: 7,
};

export const MOCK_USERS: AuthUser[] = [
  {
    id: 'USR-OFF-01',
    name: 'Rajeshwari Kulkarni',
    email: 'rajeshwari.k@mysuru.gov.in',
    role: 'officer',
    roleLabel: 'Government Officer',
    departmentId: 'DEPT-PWD',
    departmentName: 'Public Works & Roads',
    designation: 'Assistant Executive Engineer',
    badgeNumber: 'MCC-PWD-204',
    jurisdiction: 'Mysuru Central & Ward 14–22',
    phone: '+91 821 241 8810',
    isActive: true,
  },
];

export const MOCK_DEPARTMENTS: Department[] = [
  {
    id: 'DEPT-PWD',
    name: 'Public Works & Roads',
    code: 'PWD',
    headName: 'Er. Mallikarjun Swamy',
    defaultSlaDays: 4,
  },
  {
    id: 'DEPT-SWM',
    name: 'Solid Waste Management',
    code: 'SWM',
    headName: 'Smt. Kavitha Urs',
    defaultSlaDays: 2,
  },
  {
    id: 'DEPT-WSS',
    name: 'Water Supply & Sewerage',
    code: 'WSS',
    headName: 'Er. Ramesh Babu',
    defaultSlaDays: 3,
  },
  {
    id: 'DEPT-SWD',
    name: 'Stormwater & Drainage',
    code: 'SWD',
    headName: 'Er. Deepa Shetty',
    defaultSlaDays: 4,
  },
  {
    id: 'DEPT-ELC',
    name: 'Street Lighting & Electrical',
    code: 'ELC',
    headName: 'Er. Prakash Hegde',
    defaultSlaDays: 3,
  },
];

export const MOCK_OFFICERS: Officer[] = [
  {
    id: 'OFF-01',
    name: 'Rajeshwari Kulkarni',
    designation: 'Assistant Executive Engineer',
    departmentId: 'DEPT-PWD',
    departmentName: 'Public Works & Roads',
    email: 'rajeshwari.k@mysuru.gov.in',
    assignedCount: 5,
    pendingCount: 2,
    resolvedCount: 19,
    avgResolutionHours: 42,
  },
  {
    id: 'OFF-02',
    name: 'Manjunath Rao',
    designation: 'Junior Field Engineer',
    departmentId: 'DEPT-PWD',
    departmentName: 'Public Works & Roads',
    email: 'manjunath.r@mysuru.gov.in',
    assignedCount: 4,
    pendingCount: 2,
    resolvedCount: 14,
    avgResolutionHours: 51,
  },
  {
    id: 'OFF-03',
    name: 'Lakshmi Narayana',
    designation: 'Sanitation Inspector',
    departmentId: 'DEPT-SWM',
    departmentName: 'Solid Waste Management',
    email: 'lakshmi.n@mysuru.gov.in',
    assignedCount: 3,
    pendingCount: 1,
    resolvedCount: 28,
    avgResolutionHours: 18,
  },
  {
    id: 'OFF-04',
    name: 'Suresh Deshpande',
    designation: 'Waterworks Engineer',
    departmentId: 'DEPT-WSS',
    departmentName: 'Water Supply & Sewerage',
    email: 'suresh.d@mysuru.gov.in',
    assignedCount: 3,
    pendingCount: 1,
    resolvedCount: 21,
    avgResolutionHours: 30,
  },
  {
    id: 'OFF-05',
    name: 'Anitha Krishnan',
    designation: 'Drainage Maintenance Officer',
    departmentId: 'DEPT-SWD',
    departmentName: 'Stormwater & Drainage',
    email: 'anitha.k@mysuru.gov.in',
    assignedCount: 3,
    pendingCount: 2,
    resolvedCount: 16,
    avgResolutionHours: 46,
  },
  {
    id: 'OFF-06',
    name: 'Naveen Kumar M',
    designation: 'Electrical Supervisor',
    departmentId: 'DEPT-ELC',
    departmentName: 'Street Lighting & Electrical',
    email: 'naveen.m@mysuru.gov.in',
    assignedCount: 2,
    pendingCount: 1,
    resolvedCount: 24,
    avgResolutionHours: 26,
  },
];

export const MOCK_COMPLAINTS: Complaint[] = [
  {
    id: 'CIV-1001',
    title: 'Deep Pothole on Main Road near KR Circle',
    description:
      'Large carriageway pothole causing two-wheeler skids and peak-hour traffic congestion on Main Road (Sayyaji Rao Road).',
    category: 'Road Damage',
    location: 'Sample Main Road (Sayyaji Rao Road), Mysuru',
    ward: 'Ward 21 — Devaraja Mohalla',
    latitude: 12.3095,
    longitude: 76.6525,
    citizenDate: dateOnlyOffset(-18),
    aiPriority: 'High',
    aiClassification: 'Road Surface Structural Damage — Arterial Corridor',
    aiConfidence: 96,
    aiUrgencyExplanation:
      'Located on a high-traffic arterial bus corridor; risk of axle damage and pedestrian splash.',
    departmentId: 'DEPT-PWD',
    assignedDepartment: 'Public Works & Roads',
    assignedOfficerId: 'OFF-01',
    assignedOfficerName: 'Rajeshwari Kulkarni',
    status: 'Resolved',
    slaDays: 4,
    deadline: dateOnlyOffset(-14),
    resolvedAt: dateOnlyOffset(-10),
    citizenPhotos: [DEMO_PHOTOS.potholeBefore],
    duplicateComplaintIds: ['CIV-1004'],
    civicIssueId: 'ISS-2026-001',
    isRecurring: true,
    evidence: {
      id: 'EVD-1001',
      complaintId: 'CIV-1001',
      beforeImageUrl: DEMO_PHOTOS.potholeBefore,
      afterImageUrl: DEMO_PHOTOS.potholeAfter,
      resolutionDescription:
        'Cleared loose aggregate, applied tack coat, and filled depression with compacted cold-mix asphalt.',
      completionDate: dateOnlyOffset(-10),
      supportingDocName: 'PWD-WorkOrder-1001.pdf',
      submittedBy: 'Rajeshwari Kulkarni',
      submittedAt: isoDateOffset(-10),
      requiresCitizenConfirmation: false,
      verificationStatus: 'Approved',
      reviewedBy: 'Dr. Arvind Narasimhan, IAS',
      reviewedAt: isoDateOffset(-9),
      reviewNotes: 'Initial patch verified; flagged for 30-day durability check.',
    },
    history: [
      {
        id: 'H-1001-1',
        timestamp: isoDateOffset(-18),
        actor: 'CivicPulse AI Triage',
        role: 'AI Service',
        action: 'Classified as Road Damage (High Priority)',
      },
      {
        id: 'H-1001-2',
        timestamp: isoDateOffset(-17),
        actor: 'Department Dispatcher',
        role: 'Coordinator',
        action: 'Assigned to Rajeshwari Kulkarni (PWD)',
      },
      {
        id: 'H-1001-3',
        timestamp: isoDateOffset(-10),
        actor: 'Rajeshwari Kulkarni',
        role: 'Government Officer',
        action: 'Submitted repair evidence & marked Resolved',
        notes: 'Cold-mix patch completed during off-peak night shift.',
      },
    ],
  },
  {
    id: 'CIV-1025',
    title: 'Pothole Re-emerged on Main Road (Same Junction)',
    description:
      'Road surface has sunk again at the exact Main Road spot repaired 10 days ago. Water pooling inside cavity after evening showers.',
    category: 'Road Damage',
    location: 'Sample Main Road (Sayyaji Rao Road), Mysuru',
    ward: 'Ward 21 — Devaraja Mohalla',
    latitude: 12.3097,
    longitude: 76.6527,
    citizenDate: dateOnlyOffset(0),
    aiPriority: 'High',
    aiClassification: 'Recurring Road Failure — Sub-base Instability',
    aiConfidence: 98,
    aiUrgencyExplanation:
      'AI spatial-temporal match linked this report to resolved CIV-1001 within 10 days (Civic Issue ISS-2026-001). Indicates possible sub-base or water seepage cause requiring technical investigation.',
    departmentId: 'DEPT-PWD',
    assignedDepartment: 'Public Works & Roads',
    assignedOfficerId: 'OFF-01',
    assignedOfficerName: 'Rajeshwari Kulkarni',
    status: 'Pending',
    slaDays: 2,
    deadline: dateOnlyOffset(2),
    citizenPhotos: [DEMO_PHOTOS.potholeRecurred],
    duplicateComplaintIds: [],
    civicIssueId: 'ISS-2026-001',
    isRecurring: true,
    history: [
      {
        id: 'H-1025-1',
        timestamp: isoDateOffset(0),
        actor: 'CivicPulse Recurrence Engine (Demo)',
        role: 'AI Service',
        action: 'Linked to existing Civic Issue ISS-2026-001 (prev: CIV-1001)',
        notes: 'Flagged for engineering root-cause review — not an automatic fault attribution.',
      },
    ],
  },
  {
    id: 'CIV-1018',
    title: 'Garbage Accumulation near Vijayanagar Water Tank',
    description:
      'Overflowing secondary waste collection bin and uncollected organic garbage bags creating foul odour near school lane in Vijayanagar.',
    category: 'Garbage Accumulation',
    location: 'Vijayanagar 2nd Stage, Mysuru',
    ward: 'Ward 35 — Vijayanagar',
    latitude: 12.3315,
    longitude: 76.6152,
    citizenDate: dateOnlyOffset(-6),
    aiPriority: 'High',
    aiClassification: 'Sanitation & Solid Waste Overflow',
    aiConfidence: 94,
    aiUrgencyExplanation:
      'Located within 120m of a primary school and residential market; sanitation risk increases rapidly.',
    departmentId: 'DEPT-SWM',
    assignedDepartment: 'Solid Waste Management',
    assignedOfficerId: 'OFF-03',
    assignedOfficerName: 'Lakshmi Narayana',
    status: 'In Progress',
    slaDays: 2,
    deadline: dateOnlyOffset(-2), // Overdue by 2 days (1-3 days bucket)
    citizenPhotos: [DEMO_PHOTOS.garbageBefore],
    duplicateComplaintIds: ['CIV-1017'],
    history: [
      {
        id: 'H-1018-1',
        timestamp: isoDateOffset(-6),
        actor: 'CivicPulse AI Triage',
        role: 'AI Service',
        action: 'Routed to Solid Waste Management',
      },
      {
        id: 'H-1018-2',
        timestamp: isoDateOffset(-5),
        actor: 'Department Coordinator',
        role: 'Dispatcher',
        action: 'Assigned to Lakshmi Narayana',
      },
      {
        id: 'H-1018-3',
        timestamp: isoDateOffset(-3),
        actor: 'Lakshmi Narayana',
        role: 'Government Officer',
        action: 'Status updated to In Progress',
        notes: 'Compactor vehicle scheduled; awaiting secondary clearance.',
      },
    ],
  },
  {
    id: 'CIV-1019',
    title: 'Major Water Pipeline Leakage in Bannimantap',
    description:
      'Continuous clean water gushing from roadside valve chamber near Bannimantap Bus Depot, flooding footpath.',
    category: 'Water Leakage',
    location: 'Bannimantap Main Circle, Mysuru',
    ward: 'Ward 10 — Bannimantap',
    latitude: 12.3264,
    longitude: 76.6634,
    citizenDate: dateOnlyOffset(-5),
    aiPriority: 'High',
    aiClassification: 'Potable Water Main Rupture',
    aiConfidence: 95,
    aiUrgencyExplanation:
      'High water loss rate and low-pressure complaints from nearby households.',
    departmentId: 'DEPT-WSS',
    assignedDepartment: 'Water Supply & Sewerage',
    assignedOfficerId: 'OFF-04',
    assignedOfficerName: 'Suresh Deshpande',
    status: 'Pending Verification',
    slaDays: 2,
    deadline: dateOnlyOffset(1),
    citizenPhotos: [DEMO_PHOTOS.waterLeakBefore],
    duplicateComplaintIds: [],
    evidence: {
      id: 'EVD-1019',
      complaintId: 'CIV-1019',
      beforeImageUrl: DEMO_PHOTOS.waterLeakBefore,
      afterImageUrl: DEMO_PHOTOS.waterLeakAfter,
      resolutionDescription:
        'Isolated feeder line, replaced corroded rubber gasket, and pressure-tested joint for 45 minutes.',
      completionDate: dateOnlyOffset(-1),
      supportingDocName: 'WSS-PressureTest-1019.pdf',
      submittedBy: 'Suresh Deshpande',
      submittedAt: isoDateOffset(-1),
      requiresCitizenConfirmation: true,
      verificationStatus: 'Pending Review',
    },
    history: [
      {
        id: 'H-1019-1',
        timestamp: isoDateOffset(-5),
        actor: 'CivicPulse AI Triage',
        role: 'AI Service',
        action: 'Marked Critical — Potable Water Loss',
      },
      {
        id: 'H-1019-2',
        timestamp: isoDateOffset(-4),
        actor: 'Suresh Deshpande',
        role: 'Government Officer',
        action: 'Assigned and dispatched emergency repair team',
      },
      {
        id: 'H-1019-3',
        timestamp: isoDateOffset(-1),
        actor: 'Suresh Deshpande',
        role: 'Government Officer',
        action: 'Uploaded resolution evidence (Pending Citizen/Authority Verification)',
      },
    ],
  },
  {
    id: 'CIV-1020',
    title: 'Blocked Stormwater Drainage in Kuvempunagar',
    description:
      'Silt and plastic debris clogging roadside culvert at N Block Kuvempunagar causing greywater stagnation.',
    category: 'Drainage Problem',
    location: 'Kuvempunagar N Block, Mysuru',
    ward: 'Ward 46 — Kuvempunagar',
    latitude: 12.2889,
    longitude: 76.6258,
    citizenDate: dateOnlyOffset(-10),
    aiPriority: 'High',
    aiClassification: 'Stormwater Culvert Obstruction',
    aiConfidence: 91,
    aiUrgencyExplanation:
      'Stagnant water poses vector-borne disease risk and pedestrian hazard.',
    departmentId: 'DEPT-SWD',
    assignedDepartment: 'Stormwater & Drainage',
    assignedOfficerId: 'OFF-05',
    assignedOfficerName: 'Anitha Krishnan',
    status: 'Assigned',
    slaDays: 4,
    deadline: dateOnlyOffset(-5), // Overdue by 5 days (4-7 days bucket)
    citizenPhotos: [DEMO_PHOTOS.drainageBefore],
    duplicateComplaintIds: ['CIV-1012'],
    civicIssueId: 'ISS-2026-004',
    isRecurring: true,
    history: [
      {
        id: 'H-1020-1',
        timestamp: isoDateOffset(-10),
        actor: 'CivicPulse AI Triage',
        role: 'AI Service',
        action: 'Classified as Drainage Problem & linked to ISS-2026-004',
      },
      {
        id: 'H-1020-2',
        timestamp: isoDateOffset(-9),
        actor: 'Department Coordinator',
        role: 'Dispatcher',
        action: 'Assigned to Anitha Krishnan',
      },
    ],
  },
  {
    id: 'CIV-1021',
    title: 'Streetlight Failure along Hebbal Ring Road Stretch',
    description:
      'Seven consecutive LED street lamps not functioning between Hebbal Circle and Infosys Gate 2, creating dark blind spot at night.',
    category: 'Streetlight Failure',
    location: 'Hebbal Industrial Ring Road, Mysuru',
    ward: 'Ward 04 — Hebbal',
    latitude: 12.3534,
    longitude: 76.6054,
    citizenDate: dateOnlyOffset(-14),
    aiPriority: 'High',
    aiClassification: 'Public Safety Illumination Outage',
    aiConfidence: 97,
    aiUrgencyExplanation:
      'High-speed ring road stretch with shift-worker pedestrian crossings completely unlit.',
    departmentId: 'DEPT-ELC',
    assignedDepartment: 'Street Lighting & Electrical',
    assignedOfficerId: 'OFF-06',
    assignedOfficerName: 'Naveen Kumar M',
    status: 'In Progress',
    slaDays: 3,
    deadline: dateOnlyOffset(-9), // Overdue by 9 days (>7 days bucket)
    citizenPhotos: [DEMO_PHOTOS.streetlightBefore],
    duplicateComplaintIds: [],
    isEscalated: true,
    escalatedTo: 'Dr. Arvind Narasimhan, IAS',
    escalationNotes: 'Feeder transformer fault requires CESC joint clearance.',
    history: [
      {
        id: 'H-1021-1',
        timestamp: isoDateOffset(-14),
        actor: 'CivicPulse AI Triage',
        role: 'AI Service',
        action: 'Classified Critical — Nighttime Road Safety',
      },
      {
        id: 'H-1021-2',
        timestamp: isoDateOffset(-13),
        actor: 'Department Coordinator',
        role: 'Dispatcher',
        action: 'Assigned to Naveen Kumar M',
      },
      {
        id: 'H-1021-3',
        timestamp: isoDateOffset(-4),
        actor: 'System SLA Monitor',
        role: 'SLA Policy',
        action: 'Escalated to Senior Authority due to >7d delay',
      },
    ],
  },
  {
    id: 'CIV-1022',
    title: 'Damaged Footpath Slabs near Jayalakshmipuram Temple',
    description:
      'Broken concrete pedestrian slabs exposing open utility trench near Temple Road corner.',
    category: 'Public Infrastructure',
    location: 'Jayalakshmipuram 4th Main, Mysuru',
    ward: 'Ward 24 — Jayalakshmipuram',
    latitude: 12.3204,
    longitude: 76.6254,
    citizenDate: dateOnlyOffset(-2),
    aiPriority: 'Low',
    aiClassification: 'Pedestrian Walkway Hazard',
    aiConfidence: 88,
    aiUrgencyExplanation:
      'Moderate injury risk for senior citizens; no vehicle carriageway blockage.',
    departmentId: 'DEPT-PWD',
    assignedDepartment: 'Public Works & Roads',
    assignedOfficerId: null,
    assignedOfficerName: null,
    status: 'Pending',
    slaDays: 7,
    deadline: dateOnlyOffset(5),
    citizenPhotos: [DEMO_PHOTOS.potholeBefore],
    duplicateComplaintIds: [],
    history: [
      {
        id: 'H-1022-1',
        timestamp: isoDateOffset(-2),
        actor: 'CivicPulse AI Triage',
        role: 'AI Service',
        action: 'Classified Medium Priority — Awaiting Officer Assignment',
      },
    ],
  },
  {
    id: 'CIV-1023',
    title: 'Uncovered Storm Drain Grating in Gokulam 3rd Stage',
    description:
      'Missing cast-iron drain cover near Gokulam Park entrance; temporary barricade placed by residents.',
    category: 'Drainage Problem',
    location: 'Gokulam 3rd Stage, Mysuru',
    ward: 'Ward 18 — Gokulam',
    latitude: 12.3292,
    longitude: 76.6319,
    citizenDate: dateOnlyOffset(-1),
    aiPriority: 'High',
    aiClassification: 'Open Drain Safety Hazard',
    aiConfidence: 93,
    aiUrgencyExplanation:
      'Adjacent to public park and morning walkers; requires rapid cover replacement.',
    departmentId: 'DEPT-SWD',
    assignedDepartment: 'Stormwater & Drainage',
    assignedOfficerId: null,
    assignedOfficerName: null,
    status: 'Pending',
    slaDays: 4,
    deadline: dateOnlyOffset(3),
    citizenPhotos: [DEMO_PHOTOS.drainageBefore],
    duplicateComplaintIds: [],
    history: [
      {
        id: 'H-1023-1',
        timestamp: isoDateOffset(-1),
        actor: 'CivicPulse AI Triage',
        role: 'AI Service',
        action: 'Routed to Stormwater & Drainage — Unassigned',
      },
    ],
  },
  {
    id: 'CIV-1024',
    title: 'Minor Curb & Signage Repair on Chamundi Hill Road',
    description:
      'Faded speed-breaker markings and tilted directional signboard near Lalitha Mahal junction.',
    category: 'Public Infrastructure',
    location: 'Chamundi Hill Foothill Road, Mysuru',
    ward: 'Ward 51 — Nazarbad',
    latitude: 12.2974,
    longitude: 76.6746,
    citizenDate: dateOnlyOffset(-3),
    aiPriority: 'Low',
    aiClassification: 'Road Signage & Marking Maintenance',
    aiConfidence: 85,
    aiUrgencyExplanation:
      'Routine maintenance item; low immediate safety impact during daylight.',
    departmentId: 'DEPT-PWD',
    assignedDepartment: 'Public Works & Roads',
    assignedOfficerId: 'OFF-02',
    assignedOfficerName: 'Manjunath Rao',
    status: 'Assigned',
    slaDays: 12,
    deadline: dateOnlyOffset(9),
    citizenPhotos: [DEMO_PHOTOS.potholeAfter],
    duplicateComplaintIds: [],
    history: [
      {
        id: 'H-1024-1',
        timestamp: isoDateOffset(-3),
        actor: 'Department Coordinator',
        role: 'Dispatcher',
        action: 'Assigned to Manjunath Rao',
      },
    ],
  },
  {
    id: 'CIV-1026',
    title: 'Recurring Waste Dumping at Metagalli Bus Stop',
    description:
      'Commercial packaging waste dumped overnight despite previous cleanup drive.',
    category: 'Garbage Accumulation',
    location: 'Metagalli KRS Road, Mysuru',
    ward: 'Ward 06 — Metagalli',
    latitude: 12.3578,
    longitude: 76.6378,
    citizenDate: dateOnlyOffset(-4),
    aiPriority: 'Low',
    aiClassification: 'Recurring Illegal Dumping Hotspot',
    aiConfidence: 90,
    aiUrgencyExplanation:
      'Third recurrence in 45 days at the same transit stop; preventive bin placement advised.',
    departmentId: 'DEPT-SWM',
    assignedDepartment: 'Solid Waste Management',
    assignedOfficerId: 'OFF-03',
    assignedOfficerName: 'Lakshmi Narayana',
    status: 'Resolved',
    slaDays: 3,
    deadline: dateOnlyOffset(-1),
    resolvedAt: dateOnlyOffset(-1),
    citizenPhotos: [DEMO_PHOTOS.garbageBefore],
    duplicateComplaintIds: [],
    civicIssueId: 'ISS-2026-007',
    isRecurring: true,
    evidence: {
      id: 'EVD-1026',
      complaintId: 'CIV-1026',
      beforeImageUrl: DEMO_PHOTOS.garbageBefore,
      afterImageUrl: DEMO_PHOTOS.waterLeakAfter,
      resolutionDescription: 'Cleared 1.2 tonnes waste and installed twin steel bins.',
      completionDate: dateOnlyOffset(-1),
      submittedBy: 'Lakshmi Narayana',
      submittedAt: isoDateOffset(-1),
      requiresCitizenConfirmation: false,
      verificationStatus: 'Approved',
    },
    history: [
      {
        id: 'H-1026-1',
        timestamp: isoDateOffset(-4),
        actor: 'CivicPulse AI Triage',
        role: 'AI Service',
        action: 'Linked to Civic Issue ISS-2026-007',
      },
      {
        id: 'H-1026-2',
        timestamp: isoDateOffset(-1),
        actor: 'Lakshmi Narayana',
        role: 'Government Officer',
        action: 'Resolved with photographic evidence',
      },
    ],
  },
];

export const MOCK_RECURRING_ISSUES: RecurringIssue[] = [
  {
    civicIssueId: 'ISS-2026-001',
    title: 'Recurring Main Road Pothole & Sub-base Depression',
    category: 'Road Damage',
    location: 'Sample Main Road (Sayyaji Rao Road), Mysuru',
    ward: 'Ward 21 — Devaraja Mohalla',
    latitude: 12.3096,
    longitude: 76.6526,
    previousComplaintIds: ['CIV-1001'],
    newComplaintId: 'CIV-1025',
    previousResolutionDate: dateOnlyOffset(-10),
    newComplaintDate: dateOnlyOffset(0),
    daysBetweenResolutionAndRecurrence: 10,
    recurrenceCount: 2,
    departmentId: 'DEPT-PWD',
    departmentName: 'Public Works & Roads',
    assignedOfficerName: 'Rajeshwari Kulkarni',
    alertLevel: 'Critical',
    investigationStatus: 'Pending Review',
    aiPatternSummary:
      'Demo Recurrence Signal: New complaint CIV-1025 matches resolved CIV-1001 within 22m radius after 10 days. Pattern suggests underlying water seepage or sub-base compaction failure rather than surface wear alone. Recommended action: human engineering inspection.',
    previousBeforePhoto: DEMO_PHOTOS.potholeBefore,
    previousAfterPhoto: DEMO_PHOTOS.potholeAfter,
    newComplaintPhoto: DEMO_PHOTOS.potholeRecurred,
    investigationNotes: [
      {
        id: 'INV-1',
        timestamp: isoDateOffset(0),
        actor: 'CivicPulse Recurrence Intelligence (Demo)',
        role: 'AI Detection',
        action: 'Recurrence Alert Generated (Count: 2)',
        notes: 'Triggered for departmental root-cause inspection without automatic fault assignment.',
      },
    ],
  },
  {
    civicIssueId: 'ISS-2026-004',
    title: 'Repeated Stormwater Culvert Siltation',
    category: 'Drainage Problem',
    location: 'Kuvempunagar N Block, Mysuru',
    ward: 'Ward 46 — Kuvempunagar',
    latitude: 12.2889,
    longitude: 76.6258,
    previousComplaintIds: ['CIV-0942', 'CIV-0988'],
    newComplaintId: 'CIV-1020',
    previousResolutionDate: dateOnlyOffset(-24),
    newComplaintDate: dateOnlyOffset(-10),
    daysBetweenResolutionAndRecurrence: 14,
    recurrenceCount: 3,
    departmentId: 'DEPT-SWD',
    departmentName: 'Stormwater & Drainage',
    assignedOfficerName: 'Anitha Krishnan',
    alertLevel: 'High',
    investigationStatus: 'Under Investigation',
    aiPatternSummary:
      'Demo Recurrence Signal: Culvert clogs repeatedly within 14–18 days after manual desilting. Upstream construction debris and missing mesh screen suspected.',
    previousBeforePhoto: DEMO_PHOTOS.drainageBefore,
    previousAfterPhoto: DEMO_PHOTOS.potholeAfter,
    newComplaintPhoto: DEMO_PHOTOS.drainageBefore,
    investigationNotes: [
      {
        id: 'INV-2',
        timestamp: isoDateOffset(-8),
        actor: 'Anitha Krishnan',
        role: 'Government Officer',
        action: 'Field Survey Conducted',
        notes: 'Observed upstream commercial runoff carrying plastic silt; mesh trap recommended.',
      },
    ],
    correctiveAction: 'Install stainless steel upstream silt arrestor grate',
    escalatedToAuthority: false,
  },
  {
    civicIssueId: 'ISS-2026-007',
    title: 'Repeat Solid Waste Dumping at Transit Stop',
    category: 'Garbage Accumulation',
    location: 'Metagalli KRS Road, Mysuru',
    ward: 'Ward 06 — Metagalli',
    latitude: 12.3578,
    longitude: 76.6378,
    previousComplaintIds: ['CIV-0911', 'CIV-0975'],
    newComplaintId: 'CIV-1026',
    previousResolutionDate: dateOnlyOffset(-19),
    newComplaintDate: dateOnlyOffset(-4),
    daysBetweenResolutionAndRecurrence: 15,
    recurrenceCount: 3,
    departmentId: 'DEPT-SWM',
    departmentName: 'Solid Waste Management',
    assignedOfficerName: 'Lakshmi Narayana',
    alertLevel: 'Elevated',
    investigationStatus: 'Under Investigation',
    aiPatternSummary:
      'Demo Recurrence Signal: Clearing waste without night collection timing change results in repeat dumping within 2 weeks.',
    previousBeforePhoto: DEMO_PHOTOS.garbageBefore,
    previousAfterPhoto: DEMO_PHOTOS.waterLeakAfter,
    newComplaintPhoto: DEMO_PHOTOS.garbageBefore,
    investigationNotes: [
      {
        id: 'INV-3',
        timestamp: isoDateOffset(-2),
        actor: 'Lakshmi Narayana',
        role: 'Government Officer',
        action: 'Scheduled Night Collection Sweep',
        notes: 'Started nocturnal beat patrol and fixed twin-bin installation.',
      },
    ],
    correctiveAction: 'Add 9:30 PM collection sweep & twin covered bins',
  },
];

export const MOCK_NOTIFICATIONS: PortalNotification[] = [
  {
    id: 'NOTIF-1',
    type: 'recurrence',
    title: 'Recurrence Alert: CIV-1025 linked to CIV-1001',
    message:
      'CivicPulse Recurrence Intelligence flagged a repeated pothole at Sayyaji Rao Road (ISS-2026-001) 10 days after closure.',
    timestamp: isoDateOffset(0),
    read: false,
    relatedComplaintId: 'CIV-1025',
    relatedCivicIssueId: 'ISS-2026-001',
    targetRoles: ['officer'],
  },
  {
    id: 'NOTIF-2',
    type: 'verification',
    title: 'Resolution Evidence Submitted (CIV-1019)',
    message:
      'Suresh Deshpande submitted before/after evidence for Water Leakage in Bannimantap.',
    timestamp: isoDateOffset(-1),
    read: false,
    relatedComplaintId: 'CIV-1019',
    targetRoles: ['officer'],
  },
  {
    id: 'NOTIF-3',
    type: 'overdue',
    title: 'Overdue SLA Warning: CIV-1021 (>7 Days)',
    message:
      'Streetlight Failure in Hebbal has exceeded its 3-day SLA by 9 days and was escalated.',
    timestamp: isoDateOffset(-2),
    read: false,
    relatedComplaintId: 'CIV-1021',
    targetRoles: ['officer'],
  },
  {
    id: 'NOTIF-4',
    type: 'assignment',
    title: 'New High Priority Assignment: CIV-1025',
    message:
      'Pothole Re-emerged on Main Road has been routed to Public Works & Roads (Rajeshwari Kulkarni).',
    timestamp: isoDateOffset(0),
    read: false,
    relatedComplaintId: 'CIV-1025',
    targetRoles: ['officer'],
  },
  {
    id: 'NOTIF-5',
    type: 'critical',
    title: '2 Unassigned Complaints Pending Triage',
    message:
      'CIV-1022 (Jayalakshmipuram) and CIV-1023 (Gokulam) require departmental review.',
    timestamp: isoDateOffset(-1),
    read: true,
    relatedComplaintId: 'CIV-1023',
    targetRoles: ['officer'],
  },
  {
    id: 'NOTIF-6',
    type: 'escalation',
    title: 'Corrective Action Recorded on ISS-2026-007',
    message:
      'Nocturnal waste collection schedule assigned for Metagalli KRS Road.',
    timestamp: isoDateOffset(-2),
    read: true,
    relatedCivicIssueId: 'ISS-2026-007',
    targetRoles: ['officer'],
  },
];

export const MOCK_ANALYTICS_BASE: AnalyticsSummary = {
  monthlyTrends: [
    { month: 'Jul', reported: 42, resolved: 38, overdue: 4, recurring: 2 },
    { month: 'Aug', reported: 48, resolved: 43, overdue: 5, recurring: 3 },
    { month: 'Sep', reported: 55, resolved: 49, overdue: 6, recurring: 4 },
    { month: 'Oct', reported: 61, resolved: 53, overdue: 7, recurring: 5 },
    { month: 'Nov', reported: 52, resolved: 47, overdue: 4, recurring: 3 },
    { month: 'Dec', reported: 46, resolved: 39, overdue: 3, recurring: 3 },
  ],
  departmentStats: [
    {
      department: 'Public Works & Roads',
      total: 48,
      resolved: 39,
      pending: 9,
      overdue: 2,
      recurring: 3,
      avgResolutionDays: 3.4,
      durabilityRate: 88,
    },
    {
      department: 'Solid Waste Management',
      total: 64,
      resolved: 58,
      pending: 6,
      overdue: 1,
      recurring: 2,
      avgResolutionDays: 1.4,
      durabilityRate: 92,
    },
    {
      department: 'Water Supply & Sewerage',
      total: 37,
      resolved: 32,
      pending: 5,
      overdue: 1,
      recurring: 1,
      avgResolutionDays: 2.1,
      durabilityRate: 95,
    },
    {
      department: 'Stormwater & Drainage',
      total: 29,
      resolved: 22,
      pending: 7,
      overdue: 2,
      recurring: 2,
      avgResolutionDays: 4.2,
      durabilityRate: 84,
    },
    {
      department: 'Street Lighting & Electrical',
      total: 33,
      resolved: 28,
      pending: 5,
      overdue: 1,
      recurring: 0,
      avgResolutionDays: 2.6,
      durabilityRate: 97,
    },
  ],
  categoryBreakdown: [],
  priorityBreakdown: [],
  durabilityTrend: [
    { month: 'Jul', durabilityPct: 91, recurrencePct: 9 },
    { month: 'Aug', durabilityPct: 90, recurrencePct: 10 },
    { month: 'Sep', durabilityPct: 88, recurrencePct: 12 },
    { month: 'Oct', durabilityPct: 89, recurrencePct: 11 },
    { month: 'Nov', durabilityPct: 92, recurrencePct: 8 },
    { month: 'Dec', durabilityPct: 91, recurrencePct: 9 },
  ],
  avgResolutionDays: 2.7,
  recurrenceRatePct: 9.4,
  durabilityRatePct: 90.6,
};
