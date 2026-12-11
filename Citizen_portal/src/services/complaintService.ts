import AsyncStorage from '@react-native-async-storage/async-storage';
import { CATEGORY_DEPARTMENT_MAP, INITIAL_COMPLAINTS } from '../constants/mockData';
import {
  AIAnalysisResult,
  Complaint,
  ComplaintCategory,
  GrievanceDraft,
} from '../types/civic';
import { formatShortDate } from '../utils/formatters';
import { STORAGE_KEYS } from './storageKeys';

export const complaintService = {
  async loadComplaints(): Promise<Complaint[]> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.COMPLAINTS);
      if (!raw) {
        await AsyncStorage.setItem(
          STORAGE_KEYS.COMPLAINTS,
          JSON.stringify(INITIAL_COMPLAINTS)
        );
        return INITIAL_COMPLAINTS;
      }
      return JSON.parse(raw) as Complaint[];
    } catch {
      return INITIAL_COMPLAINTS;
    }
  },

  async saveComplaints(complaints: Complaint[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));
  },

  async submitComplaint(params: {
    draft: GrievanceDraft;
    analysis: AIAnalysisResult;
    selectedCategory: ComplaintCategory;
    citizenName: string;
  }): Promise<{ complaint: Complaint; allComplaints: Complaint[] }> {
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
    const existing = await this.loadComplaints();
    const updated = existing.filter((item) => item.id !== complaintId);
    await this.saveComplaints(updated);
    return updated;
  },
};
