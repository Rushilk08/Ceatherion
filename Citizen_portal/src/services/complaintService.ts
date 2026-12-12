import AsyncStorage from '@react-native-async-storage/async-storage';
import { CATEGORY_DEPARTMENT_MAP, INITIAL_COMPLAINTS } from '../constants/mockData';
import {
  AIAnalysisResult,
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  GrievanceDraft,
} from '../types/civic';
import { formatShortDate } from '../utils/formatters';
import { API_ORIGIN, apiFetch, getAuthToken, setAuthToken } from './apiConfig';
import { STORAGE_KEYS } from './storageKeys';

function mapBackendStatus(raw?: string): ComplaintStatus {
  const s = String(raw || '').toLowerCase();
  if (s === 'resolved') return 'Resolved';
  if (s === 'rejected') return 'Rejected';
  if (s === 'in_progress' || s === 'assigned') return 'In Progress';
  if (s === 'under_review' || s === 'flagged_review') return 'Under Review';
  return 'Submitted';
}

function mapBackendCategory(raw?: string): ComplaintCategory {
  const c = String(raw || '').toLowerCase();
  if (c.includes('road') || c.includes('pothole')) return 'Road and Infrastructure';
  if (c.includes('garbage') || c.includes('sanitation') || c.includes('waste')) return 'Sanitation';
  if (c.includes('water')) return 'Water Supply';
  if (c.includes('electric') || c.includes('light')) return 'Electricity';
  if (c.includes('drain') || c.includes('flood')) return 'Drainage';
  if (c.includes('safety') || c.includes('manhole')) return 'Public Safety';
  return 'Other';
}

function mapBackendComplaint(row: any): Complaint {
  const category = mapBackendCategory(row.ai_category);
  const deptInfo = CATEGORY_DEPARTMENT_MAP[category];
  const created = row.created_at ? new Date(row.created_at) : new Date();
  const submittedDate = formatShortDate(created);
  const status = mapBackendStatus(row.incident_status || row.status);
  const imageUrl = row.image_url
    ? row.image_url.startsWith('http')
      ? row.image_url
      : `${API_ORIGIN}${row.image_url}`
    : null;

  return {
    id: row.id,
    referenceId: `#${row.complaint_code || 'CIV-001'}`,
    title: row.title || `${category} Report`,
    description: row.user_description || row.ai_description || '',
    category,
    department: row.department_name || deptInfo.department,
    location: row.address || `${Number(row.latitude || 0).toFixed(4)}, ${Number(row.longitude || 0).toFixed(4)}`,
    ward: row.address || 'Municipal Ward',
    submittedDate,
    submittedAtIso: created.toISOString(),
    eta: 'ETA: 48 hrs',
    status,
    assignedOfficer: `Queued for ${row.department_name || deptInfo.department}`,
    photos: imageUrl ? [imageUrl] : [],
    aiSummary: row.ai_description || row.title || 'Analyzed by CivicAI',
    timeline: [
      {
        id: `t-${row.id}-1`,
        status,
        title: `Linked to ${row.incident_code || 'Incident'}`,
        description: `Routed to ${row.department_name || deptInfo.department}.`,
        timestamp: submittedDate,
        actor: 'CivicAI Backend',
      },
    ],
  };
}

async function uriToBase64(uri: string): Promise<string | null> {
  if (!uri) return null;
  if (uri.startsWith('data:')) return uri;
  try {
    const blob: Blob = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = () => resolve(xhr.response);
      xhr.onerror = () => reject(new Error('XHR file read failed'));
      xhr.responseType = 'blob';
      xhr.open('GET', uri, true);
      xhr.send(null);
    });
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function getScopedComplaintsKey(): Promise<string> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE);
    if (raw) {
      const p = JSON.parse(raw);
      const id = (p.email || p.citizenId || p.id || 'default').toLowerCase();
      return `${STORAGE_KEYS.COMPLAINTS}:${id}`;
    }
  } catch {
    // ignore
  }
  return STORAGE_KEYS.COMPLAINTS;
}

export const complaintService = {
  async loadComplaints(): Promise<Complaint[]> {
    try {
      const token = await getAuthToken();
      if (token) {
        const res = await apiFetch<{ complaints: any[] }>('/complaints/my');
        if (Array.isArray(res.complaints)) {
          const mapped = res.complaints.map(mapBackendComplaint);
          await this.saveComplaints(mapped);
          return mapped;
        }
      }
    } catch {
      // Fall back to local cache when backend is offline
    }

    try {
      const key = await getScopedComplaintsKey();
      const raw = await AsyncStorage.getItem(key);
      if (!raw) {
        await AsyncStorage.setItem(key, JSON.stringify([]));
        return [];
      }
      return JSON.parse(raw) as Complaint[];
    } catch {
      return [];
    }
  },

  async saveComplaints(complaints: Complaint[]): Promise<void> {
    const key = await getScopedComplaintsKey();
    await AsyncStorage.setItem(key, JSON.stringify(complaints));
  },

  async submitComplaint(params: {
    draft: GrievanceDraft;
    analysis: AIAnalysisResult;
    selectedCategory: ComplaintCategory;
    citizenName: string;
  }): Promise<{ complaint: Complaint; allComplaints: Complaint[] }> {
    const token = await getAuthToken();
    const photoUri = params.draft.photos[0];

    if (token) {
      try {
        const submitWithFormOrJson = async () => {
          if (photoUri) {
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
              formData.append('latitude', String((params.draft as any).latitude ?? 12.2958));
              formData.append('longitude', String((params.draft as any).longitude ?? 76.6394));
              formData.append('description', params.draft.description.trim());
              formData.append('title', params.analysis.generatedTitle);
              formData.append('address', params.draft.location.trim());
              formData.append('category', params.selectedCategory);
              formData.append('captureSource', 'camera');

              return await apiFetch<{ complaint: any; incident: any; department: any }>('/complaints', {
                method: 'POST',
                body: formData,
              });
            } catch (formErr: any) {
              if (String(formErr?.message || '').includes('401')) throw formErr;
            }
          }

          const resolvedBase64 =
            params.draft.photoBase64 || (photoUri ? await uriToBase64(photoUri) : null);

          return await apiFetch<{ complaint: any; incident: any; department: any }>('/complaints', {
            method: 'POST',
            body: JSON.stringify({
              latitude: (params.draft as any).latitude ?? 12.2958,
              longitude: (params.draft as any).longitude ?? 76.6394,
              description: params.draft.description.trim(),
              title: params.analysis.generatedTitle,
              address: params.draft.location.trim(),
              category: params.selectedCategory,
              captureSource: 'camera',
              imageBase64: resolvedBase64,
            }),
          });
        };

        const res = await submitWithFormOrJson();

        if (res.complaint) {
          const mapped = mapBackendComplaint({
            ...res.complaint,
            incident_code: res.incident?.incident_code,
            incident_status: res.incident?.status,
            department_name: res.department?.name,
          });
          const existing = await this.loadComplaints();
          const updated = [mapped, ...existing.filter((c) => c.id !== mapped.id)];
          await this.saveComplaints(updated);
          return { complaint: mapped, allComplaints: updated };
        }
      } catch {
        // Fall back to local storage if backend upload fails
      }
    }

    const existing = await this.loadComplaints();
    const maxNum = existing.reduce((max, item) => {
      const parsed = parseInt(item.referenceId.replace(/\D/g, ''), 10);
      return Number.isNaN(parsed) ? max : Math.max(max, parsed);
    }, 1000);
    const numericId = maxNum + 1;
    const referenceId = `#CIV-${numericId}`;
    const now = new Date();
    const submittedDate = formatShortDate(now);
    const deptInfo = CATEGORY_DEPARTMENT_MAP[params.selectedCategory];

    const newComplaint: Complaint = {
      id: `civ-${numericId}`,
      referenceId,
      title: params.analysis.generatedTitle,
      description: params.draft.description.trim(),
      category: params.selectedCategory,
      department: deptInfo.department,
      location: params.draft.location.trim(),
      ward: params.draft.ward,
      submittedDate,
      submittedAtIso: now.toISOString(),
      eta: 'ETA: 48 hrs',
      status: 'Submitted',
      assignedOfficer: `Queued for ${deptInfo.department}`,
      photos: params.draft.photos,
      aiSummary: params.analysis.aiSummary,
      timeline: [
        {
          id: `t-${numericId}-1`,
          status: 'Submitted',
          title: 'Grievance Logged via CivicAI',
          description: `Classified under ${params.selectedCategory} and queued for ${deptInfo.department}.`,
          timestamp: `${submittedDate.slice(0, 6)}, Just now`,
          actor: params.citizenName,
        },
      ],
    };

    const updated = [newComplaint, ...existing];
    await this.saveComplaints(updated);
    return { complaint: newComplaint, allComplaints: updated };
  },

  async rateComplaint(complaintId: string, rating: number): Promise<Complaint[]> {
    const existing = await this.loadComplaints();
    const updated = existing.map((item) =>
      item.id === complaintId ? { ...item, rating } : item
    );
    await this.saveComplaints(updated);
    return updated;
  },

  async deleteComplaint(complaintId: string): Promise<Complaint[]> {
    try {
      const token = await getAuthToken();
      if (token) {
        await apiFetch(`/complaints/${encodeURIComponent(complaintId)}`, {
          method: 'DELETE',
        });
      }
    } catch {
      // Ignore if complaint only existed locally
    }

    const existing = await this.loadComplaints();
    const updated = existing.filter((item) => item.id !== complaintId);
    await this.saveComplaints(updated);
    return updated;
  },
};
