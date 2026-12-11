import React from 'react';
import { ComplaintStatus, PriorityLevel, RecurrenceAlertLevel } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

const STATUS_STYLES: Record<ComplaintStatus, string> = {
  Pending: 'bg-[#F5F1E8] text-[#101E32] border-[#DFD7C4]',
  Assigned: 'bg-blue-50 text-[#101E32] border-blue-200',
  'In Progress': 'bg-[#FEF3DD] text-[#9A5E0A] border-[#F3D89F]',
  'Pending Verification': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Resolved: 'bg-[#E7F2EC] text-[#256953] border-[#B7DBC9]',
  Overdue: 'bg-[#FDECEC] text-[#B83232] border-[#F4C4C4]',
  Escalated: 'bg-[#FDECEC] text-[#9B1C1C] border-[#D74747]',
};

const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  High: 'bg-[#D74747] text-white border-[#B83232]',
  Low: 'bg-[#E7F2EC] text-[#256953] border-[#B7DBC9]',
};

const RECURRENCE_STYLES: Record<RecurrenceAlertLevel, string> = {
  Critical: 'bg-[#FDECEC] text-[#B83232] border-[#F4C4C4]',
  High: 'bg-[#FEF3DD] text-[#9A5E0A] border-[#F3D89F]',
  Elevated: 'bg-[#F5F1E8] text-[#101E32] border-[#DFD7C4]',
};

export const StatusBadge: React.FC<{ status: ComplaintStatus }> = ({ status }) => {
  const { translateStatus } = useLanguage();
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
        STATUS_STYLES[status] || STATUS_STYLES.Pending
      }`}
    >
      {translateStatus(status)}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: PriorityLevel }> = ({ priority }) => {
  const { translatePriority } = useLanguage();
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border whitespace-nowrap ${
        PRIORITY_STYLES[priority] || PRIORITY_STYLES.High
      }`}
    >
      {translatePriority(priority)}
    </span>
  );
};

export const RecurrenceBadge: React.FC<{ level: RecurrenceAlertLevel }> = ({ level }) => {
  const { translateAlertLevel } = useLanguage();
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
        RECURRENCE_STYLES[level]
      }`}
    >
      {translateAlertLevel(level)}
    </span>
  );
};
