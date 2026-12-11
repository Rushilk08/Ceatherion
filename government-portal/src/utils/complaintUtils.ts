import { Complaint, PriorityLevel, SlaConfig } from '../types';

export type OverdueBucket = '1-3' | '4-7' | '7+';

/**
 * Computes how many whole days a complaint is past its resolution deadline.
 * Resolved complaints are never marked overdue.
 */
export function getOverdueDays(complaint: Complaint, referenceDate: Date = new Date()): number {
  if (complaint.status === 'Resolved') return 0;

  const deadlineDate = new Date(`${complaint.deadline}T23:59:59`);
  const refStart = new Date(referenceDate);
  const diffMs = refStart.getTime() - deadlineDate.getTime();
  if (diffMs <= 0) return 0;

  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function isComplaintOverdue(complaint: Complaint, referenceDate: Date = new Date()): boolean {
  return getOverdueDays(complaint, referenceDate) > 0;
}

export function getOverdueBucket(overdueDays: number): OverdueBucket | null {
  if (overdueDays <= 0) return null;
  if (overdueDays <= 3) return '1-3';
  if (overdueDays <= 7) return '4-7';
  return '7+';
}

export function computeEffectiveStatus(complaint: Complaint, referenceDate: Date = new Date()) {
  if (complaint.status !== 'Resolved' && complaint.status !== 'Escalated' && isComplaintOverdue(complaint, referenceDate)) {
    return 'Overdue' as const;
  }
  return complaint.status;
}

export function getDefaultDeadlineForPriority(priority: PriorityLevel, slaConfig: SlaConfig): string {
  const days = slaConfig[priority] ?? 5;
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

export function formatShortDate(dateString: string): string {
  if (!dateString) return '—';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString: string): string {
  if (!dateString) return '—';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function exportRowsToCsv(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
