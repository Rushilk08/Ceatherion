const ROLES = Object.freeze({
  CITIZEN: 'citizen',
  OFFICER: 'officer',
  ADMIN: 'admin',
});

const INCIDENT_STATUS = Object.freeze({
  OPEN: 'open',
  UNDER_REVIEW: 'under_review',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  REJECTED: 'rejected',
  ESCALATED: 'escalated',
});

const COMPLAINT_STATUS = Object.freeze({
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  LINKED_DUPLICATE: 'linked_duplicate',
  FLAGGED_REVIEW: 'flagged_review',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  REJECTED: 'rejected',
});

const PRIORITY = Object.freeze({
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
});

// SLA hours by priority before automatic escalation
const SLA_HOURS_BY_PRIORITY = Object.freeze({
  critical: 6,
  high: 24,
  medium: 72,
  low: 120,
});

// Department routing table keyed by normalized AI issue category
const CATEGORY_TO_DEPARTMENT = Object.freeze({
  pothole: 'ROADS',
  road_damage: 'ROADS',
  road_and_infrastructure: 'ROADS',
  broken_footpath: 'ROADS',
  garbage: 'SANITATION',
  sanitation: 'SANITATION',
  waste_dumping: 'SANITATION',
  overflowing_bin: 'SANITATION',
  water_leak: 'WATER',
  water_supply: 'WATER',
  pipe_burst: 'WATER',
  water_contamination: 'WATER',
  streetlight_outage: 'ELECTRICAL',
  electricity: 'ELECTRICAL',
  exposed_wire: 'ELECTRICAL',
  drainage: 'DRAINAGE',
  drainage_blockage: 'DRAINAGE',
  flooding: 'DRAINAGE',
  open_manhole: 'SAFETY',
  public_safety: 'SAFETY',
  fallen_tree: 'SAFETY',
  other: 'GENERAL',
  other_civic_issues: 'GENERAL',
});

// Prototype pHash (64-bit Hamming distance) thresholds from CivicAI spec
const PHASH_THRESHOLDS = Object.freeze({
  EXACT: 0,
  HIGHLY_SIMILAR_MAX: 5,
  REVIEW_MAX: 10,
});

// Default radius (meters) and time window (hours) for GPS + category incident matching
const DUPLICATE_MATCH_CONFIG = Object.freeze({
  MAX_DISTANCE_METERS: 150,
  LOOKBACK_HOURS: 168, // 7 days
});

module.exports = {
  ROLES,
  INCIDENT_STATUS,
  COMPLAINT_STATUS,
  PRIORITY,
  SLA_HOURS_BY_PRIORITY,
  CATEGORY_TO_DEPARTMENT,
  PHASH_THRESHOLDS,
  DUPLICATE_MATCH_CONFIG,
};
