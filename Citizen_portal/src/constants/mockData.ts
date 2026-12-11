import {
  CitizenProfile,
  Complaint,
  ComplaintCategory,
  NotificationItem,
} from '../types/civic';

export const GRIEVANCE_CATEGORIES: ComplaintCategory[] = [
  'Road and Infrastructure',
  'Sanitation',
  'Water Supply',
  'Electricity',
  'Public Safety',
  'Drainage',
  'Other',
];

export const CATEGORY_DEPARTMENT_MAP: Record<
  ComplaintCategory,
  { department: string; unit: string; reasoning: string }
> = {
  'Road and Infrastructure': {
    department: 'Public Works Dept',
    unit: 'Zone North • Road Maintenance Unit',
    reasoning:
      'Road surface defects, potholes, and pavement damage fall under municipal asphalt & civil maintenance.',
  },
  Sanitation: {
    department: 'Sanitation & Waste Dept',
    unit: 'Municipal • Solid Waste Collection Unit',
    reasoning:
      'Uncollected waste, overflowing bins, and park littering are handled by municipal sanitation crews.',
  },
  'Water Supply': {
    department: 'Water Works & Supply',
    unit: 'Zone North • Pipeline & Valve Division',
    reasoning:
      'Leaking mains, low pressure, and supply disruptions require water utility engineering inspection.',
  },
  Electricity: {
    department: 'Electrical Grid Dept',
    unit: 'Municipal • Streetlight & Feeder Cell',
    reasoning:
      'Streetlight outages, exposed wiring, and pole faults are dispatched to municipal electrical technicians.',
  },
  'Public Safety': {
    department: 'Civic Safety & Traffic',
    unit: 'Central Zone • Pedestrian Safety Desk',
    reasoning:
      'Missing signage, unsafe crossings, and damaged guardrails are coordinated by civic safety officers.',
  },
  Drainage: {
    department: 'Stormwater & Drainage',
    unit: 'Zone North • Desilting & Drain Unit',
    reasoning:
      'Blocked storm drains, waterlogging, and open manholes are assigned to drainage clearance teams.',
  },
  Other: {
    department: 'Municipal General Desk',
    unit: 'Central Citizen Grievance Cell',
    reasoning:
      'General civic requests are reviewed by the municipal nodal officer for appropriate departmental routing.',
  },
};

export const DEFAULT_CITIZEN_PROFILE: CitizenProfile = {
  id: 'citizen-01',
  citizenId: 'HN23-8841',
  fullName: 'Rushil Verma',
  firstName: 'Rushil',
  phone: '+91 98765 43210',
  email: 'rushil.verma@civic.local',
  primaryAddress: 'Sector 14, Downtown',
  ward: 'Downtown',
  language: 'English',
  savedAddresses: [],
  accessibility: {
    largeText: false,
    highContrastBadges: false,
    reduceMotion: false,
    biometricQuickSignIn: true,
  },
};

export const INITIAL_COMPLAINTS: Complaint[] = [];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];
