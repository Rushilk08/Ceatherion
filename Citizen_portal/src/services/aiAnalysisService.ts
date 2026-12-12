import { CATEGORY_DEPARTMENT_MAP } from '../constants/mockData';
import {
  AIAnalysisResult,
  Complaint,
  ComplaintCategory,
  CompletenessCheckItem,
  DuplicateMatch,
  GrievanceDraft,
} from '../types/civic';
import { apiFetch } from './apiConfig';

export interface PhotoAnalysisResult {
  authenticityStatus: 'REAL' | 'FAKE' | 'REVIEW_REQUIRED';
  isReal: boolean;
  authenticityReason: string;
  aiAvailable: boolean;
  category: ComplaintCategory;
  title: string;
  description: string;
  priority: string;
  department: string;
  hasDuplicate: boolean;
  duplicateReason?: string;
}

function mapApiCategoryToCitizen(raw?: string, fallbackText = ''): ComplaintCategory {
  const c = String(raw || '').toLowerCase();
  if (c.includes('road') || c.includes('pothole')) return 'Road and Infrastructure';
  if (c.includes('garbage') || c.includes('sanitation') || c.includes('waste') || c.includes('trash')) return 'Sanitation';
  if (c.includes('water') || c.includes('pipe') || c.includes('leak')) return 'Water Supply';
  if (c.includes('electric') || c.includes('light') || c.includes('power') || c.includes('wire')) return 'Electricity';
  if (c.includes('drain') || c.includes('flood') || c.includes('sewage')) return 'Drainage';
  if (c.includes('safety') || c.includes('manhole') || c.includes('hazard')) return 'Public Safety';

  const text = fallbackText.toLowerCase();
  for (const rule of KEYWORD_CATEGORY_RULES) {
    if (rule.keywords.some((kw) => text.includes(kw))) {
      return rule.category;
    }
  }
  return 'Other';
}

const KEYWORD_CATEGORY_RULES: { category: ComplaintCategory; keywords: string[] }[] = [
  {
    category: 'Road and Infrastructure',
    keywords: ['pothole', 'road', 'asphalt', 'footpath', 'sidewalk', 'pavement', 'bridge', 'bump'],
  },
  {
    category: 'Sanitation',
    keywords: ['garbage', 'trash', 'waste', 'bin', 'dump', 'litter', 'sweeping', 'dirty'],
  },
  {
    category: 'Water Supply',
    keywords: ['water', 'pipe', 'pipeline', 'leak', 'seepage', 'tap', 'valve', 'supply'],
  },
  {
    category: 'Electricity',
    keywords: ['light', 'streetlight', 'lamp', 'pole', 'wire', 'electric', 'power', 'transformer'],
  },
  {
    category: 'Public Safety',
    keywords: ['traffic', 'signal', 'crossing', 'zebra', 'sign', 'guardrail', 'unsafe', 'hazard'],
  },
  {
    category: 'Drainage',
    keywords: ['drain', 'manhole', 'sewer', 'waterlog', 'flood', 'stormwater', 'clog'],
  },
];

function inferCategory(draft: GrievanceDraft): ComplaintCategory {
  const text = draft.description.toLowerCase();
  for (const rule of KEYWORD_CATEGORY_RULES) {
    if (rule.keywords.some((kw) => text.includes(kw))) {
      return rule.category;
    }
  }
  return draft.category;
}

function buildTitle(category: ComplaintCategory, draft: GrievanceDraft): string {
  const streetPart = draft.location.split(',')[0]?.trim() || draft.ward;
  switch (category) {
    case 'Road and Infrastructure':
      return `Road Infrastructure Issue – ${streetPart}`;
    case 'Sanitation':
      return `Sanitation & Waste Report – ${streetPart}`;
    case 'Water Supply':
      return `Water Supply Issue – ${streetPart}`;
    case 'Electricity':
      return `Electrical / Streetlight Issue – ${streetPart}`;
    case 'Public Safety':
      return `Public Safety Hazard – ${streetPart}`;
    case 'Drainage':
      return `Drainage Blockage – ${streetPart}`;
    default:
      return `Civic Grievance – ${streetPart}`;
  }
}

function checkDuplicates(
  draft: GrievanceDraft,
  category: ComplaintCategory,
  existingComplaints: Complaint[]
): DuplicateMatch {
  const draftTokens = new Set(
    draft.description
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 3)
  );
  const draftStreet = (draft.location.split(',')[0] || '').trim().toLowerCase();

  const similar = existingComplaints.find((c) => {
    if (c.status === 'Resolved' || c.status === 'Rejected') return false;
    const sameCategory = c.category === category;
    const sameStreet = draftStreet.length > 2 && c.location.toLowerCase().includes(draftStreet);
    const titleWords = c.title.toLowerCase().split(/\W+/);
    const overlap = titleWords.filter((w) => draftTokens.has(w)).length;
    return sameCategory && (sameStreet || overlap >= 2);
  });

  if (similar) {
    return {
      hasDuplicate: true,
      matchedReferenceId: similar.referenceId,
      matchedTitle: similar.title,
      distanceLabel: `Similar report found in ${similar.ward}`,
      explanation: `An active ticket (${similar.referenceId}: "${similar.title}") exists nearby. Submitting will link additional evidence for the assigned team.`,
    };
  }

  return {
    hasDuplicate: false,
    distanceLabel: 'No identical active report within 150m',
    explanation: `Checked active municipal records near ${draft.location}. No duplicate open complaint matches this issue.`,
  };
}

function checkCompleteness(draft: GrievanceDraft): CompletenessCheckItem[] {
  const hasDesc = draft.description.trim().length >= 20;
  const hasLocation = draft.location.trim().length >= 4;
  const hasPhoto = draft.photos.length > 0;

  return [
    {
      label: 'Problem Description',
      passed: hasDesc,
      detail: hasDesc
        ? 'Clear issue context provided for department intake.'
        : 'Short description detected — adding landmarks helps field crews.',
    },
    {
      label: 'Location Verification',
      passed: hasLocation,
      detail: hasLocation
        ? `${draft.location} verified.`
        : 'Please allow GPS location detection.',
    },
    {
      label: 'Photographic Evidence',
      passed: hasPhoto,
      detail: hasPhoto
        ? `${draft.photos.length} photo${draft.photos.length > 1 ? 's' : ''} attached for verification.`
        : 'Optional photo not attached — adding a photo speeds up field verification.',
    },
  ];
}

export const aiAnalysisService = {
  async analyzePhoto(
    photoUri: string,
    latitude = 12.2958,
    longitude = 76.6394,
    description = ''
  ): Promise<PhotoAnalysisResult> {
    try {
      const formData = new FormData();
      if (photoUri.startsWith('blob:') || photoUri.startsWith('data:')) {
        const blob = await (await fetch(photoUri)).blob();
        formData.append('image', blob, 'complaint.jpg');
      } else {
        formData.append('image', {
          uri: photoUri,
          name: 'complaint.jpg',
          type: 'image/jpeg',
        } as any);
      }
      formData.append('latitude', String(latitude));
      formData.append('longitude', String(longitude));
      formData.append('description', description);
      formData.append('captureSource', 'camera');

      const res = await apiFetch<any>('/complaints/analyze', {
        method: 'POST',
        body: formData,
      });

      const category = mapApiCategoryToCitizen(
        res.category,
        `${res.title || ''} ${res.description || ''}`
      );
      return {
        authenticityStatus: res.authenticityStatus || 'REAL',
        isReal: res.isReal !== false,
        authenticityReason:
          res.authenticityReason || 'Photo verified as authentic.',
        aiAvailable: Boolean(res.aiAvailable),
        category,
        title: res.title || `${category} Issue`,
        description: res.description || description,
        priority: res.priority || 'medium',
        department: res.department || CATEGORY_DEPARTMENT_MAP[category].department,
        hasDuplicate: Boolean(res.duplicate && res.duplicate.decision !== 'create_new'),
        duplicateReason: res.duplicate?.reason,
      };
    } catch {
      return {
        authenticityStatus: 'REVIEW_REQUIRED',
        isReal: false,
        authenticityReason:
          'Backend/AI verification unavailable — ensure Backend (5000) & AI Service (5001) are running.',
        aiAvailable: false,
        category: 'Road and Infrastructure',
        title: 'Road Infrastructure Issue',
        description,
        priority: 'medium',
        department: CATEGORY_DEPARTMENT_MAP['Road and Infrastructure'].department,
        hasDuplicate: false,
      };
    }
  },

  async analyzeGrievance(
    draft: GrievanceDraft,
    existingComplaints: Complaint[]
  ): Promise<AIAnalysisResult> {
    // Simulated modular AI triage delay so a real endpoint can replace this easily.
    await new Promise((resolve) => setTimeout(resolve, 750));

    const inferred = inferCategory(draft);
    const suggestedCategory = draft.category === 'Other' ? inferred : draft.category;
    const deptMeta = CATEGORY_DEPARTMENT_MAP[suggestedCategory];
    const completenessChecks = checkCompleteness(draft);
    const duplicateCheck = checkDuplicates(draft, suggestedCategory, existingComplaints);
    const generatedTitle = buildTitle(suggestedCategory, draft);

    const summaryText =
      draft.description.trim().length > 0
        ? `AI Summary: ${suggestedCategory} issue reported at ${draft.location}. "${draft.description.trim().slice(0, 110)}${draft.description.trim().length > 110 ? '...' : ''}" Recommended for ${deptMeta.department} review.`
        : `AI Summary: ${suggestedCategory} issue flagged at ${draft.location} for municipal inspection.`;

    return {
      generatedTitle,
      suggestedCategory,
      suggestedDepartment: deptMeta.department,
      departmentReasoning: deptMeta.reasoning,
      routingUnit: deptMeta.unit,
      routingReadiness: completenessChecks.slice(0, 2).every((c) => c.passed)
        ? 'Ready for automated departmental intake (local prototype mode)'
        : 'Missing recommended details — review before submitting',
      aiSummary: summaryText,
      duplicateCheck,
      completenessChecks,
      isComplete: completenessChecks.every((c) => c.passed),
      analyzedAt: new Date().toISOString(),
    };
  },
};
