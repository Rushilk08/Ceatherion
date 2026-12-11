import { ComplaintStatus } from '../types/civic';

export function formatShortDate(date: Date): string {
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const day = String(date.getDate()).padStart(2, '0');
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatCompactDayMonth(submittedDate: string): string {
  const parts = submittedDate.split(' ');
  if (parts.length >= 2) {
    return `${parts[0]} ${parts[1]}`;
  }
  return submittedDate;
}

export function formatTwoDigits(count: number): string {
  return String(count);
}

export function isComplaintActive(status: ComplaintStatus): boolean {
  return status === 'Submitted' || status === 'Under Review' || status === 'In Progress';
}

export function validatePhoneOrEmail(value: string): { valid: boolean; error?: string } {
  const trimmed = value.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your mobile number or email address.' };
  }
  if (trimmed.includes('@')) {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    return emailOk
      ? { valid: true }
      : { valid: false, error: 'Please enter a valid email address.' };
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10) {
    return { valid: false, error: 'Mobile number must have at least 10 digits.' };
  }
  return { valid: true };
}
