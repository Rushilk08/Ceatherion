import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, Filter, RefreshCw, Search } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { PriorityBadge, StatusBadge } from '../components/common/StatusBadge';
import {
  computeEffectiveStatus,
  formatShortDate,
  isComplaintOverdue,
} from '../utils/complaintUtils';
import { ComplaintStatus, PriorityLevel } from '../types';

interface ComplaintsPageProps {
  assignedOnly?: boolean;
}

const STATUS_FILTERS: Array<'All' | ComplaintStatus> = [
  'All',
  'Pending',
  'Assigned',
  'In Progress',
  'Pending Verification',
  'Resolved',
  'Overdue',
];

const PRIORITY_FILTERS: Array<'All' | PriorityLevel> = ['All', 'High', 'Low'];

export const ComplaintsPage: React.FC<ComplaintsPageProps> = ({ assignedOnly = false }) => {
  const { complaints } = usePortal();
  const { user } = useAuth();
  const {
    t,
    translateStatus,
    translatePriority,
    translateCategory,
    localizeComplaint,
  } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialStatus = searchParams.get('status') || 'All';
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus);
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const scopedComplaints = useMemo(() => {
    const base = !assignedOnly || !user
      ? complaints
      : complaints.filter(
          (c) =>
            c.assignedOfficerName === user.name || c.departmentId === user.departmentId
        );
    return base.map(localizeComplaint);
  }, [complaints, assignedOnly, user, localizeComplaint]);

  const filteredComplaints = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return scopedComplaints.filter((c) => {
      const effectiveStatus = computeEffectiveStatus(c);

      if (statusFilter !== 'All') {
        if (statusFilter === 'Overdue') {
          if (!isComplaintOverdue(c)) return false;
        } else if (c.status !== statusFilter && effectiveStatus !== statusFilter) {
          return false;
        }
      }

      if (priorityFilter !== 'All' && c.aiPriority !== priorityFilter) {
        return false;
      }

      if (query) {
        const matchesId = c.id.toLowerCase().includes(query);
        const matchesCategory = c.category.toLowerCase().includes(query);
        const matchesLocation = c.location.toLowerCase().includes(query);
        const matchesTitle = c.title.toLowerCase().includes(query);
        if (!matchesId && !matchesCategory && !matchesLocation && !matchesTitle) {
          return false;
        }
      }

      return true;
    });
  }, [scopedComplaints, statusFilter, priorityFilter, searchTerm]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#E2D9C5] bg-white/95 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#101E32]">
              {assignedOnly ? t.assignedComplaintsQueue : t.allMunicipalComplaints}
            </h2>
            <p className="text-xs text-slate-500">
              {t.showingGrievances}: {filteredComplaints.length} / {scopedComplaints.length}
            </p>
          </div>

          <div className="flex flex-1 flex-wrap items-center gap-2.5 lg:max-w-2xl lg:justify-end">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                aria-label="Search by complaint ID, category, or location"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.searchComplaintsPlaceholder}
                className="w-full rounded-xl border border-[#DFD7C4] bg-[#FAF7F0] py-2 pl-9 pr-3 text-xs text-[#101E32] focus:border-[#101E32] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500" />
              <select
                aria-label="Filter by AI priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="rounded-xl border border-[#DFD7C4] bg-white px-3 py-2 text-xs font-semibold text-[#101E32] focus:border-[#101E32] focus:outline-none"
              >
                {PRIORITY_FILTERS.map((p) => (
                  <option key={p} value={p}>
                    {t.priorityFilterPrefix}: {p === 'All' ? t.all : translatePriority(p)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#EFE9D9] pt-3">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#101E32] text-white'
                    : 'bg-[#F5F1E8] text-[#101E32] hover:bg-[#E7DEC9]'
                }`}
              >
                {status === 'All' ? t.all : translateStatus(status)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="space-y-3 md:hidden">
        {filteredComplaints.map((c) => {
          const effStatus = computeEffectiveStatus(c);
          return (
            <div
              key={c.id}
              className="rounded-2xl border border-[#E2D9C5] bg-white/95 p-4 shadow-sm space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-code font-bold text-[#101E32]">{c.id}</span>
                  {c.isRecurring && (
                    <span className="inline-flex items-center rounded bg-[#FEF3DD] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A5E0A]">
                      <RefreshCw className="mr-0.5 h-2.5 w-2.5" />
                      Rec
                    </span>
                  )}
                </div>
                <PriorityBadge priority={c.aiPriority} />
              </div>
              <p className="text-sm font-bold text-[#101E32] leading-snug">{c.title}</p>
              <p className="text-slate-600 leading-snug">
                {translateCategory(c.category)} • {c.location}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE9D9]">
                <StatusBadge status={effStatus} />
                <span className="text-slate-500">
                  {t.due}: {formatShortDate(c.deadline)}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(`/complaints/${c.id}`)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DFD7C4] bg-[#FAF7F0] px-2.5 py-1.5 font-semibold text-[#101E32]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {t.viewDetails}
                </button>
              </div>
            </div>
          );
        })}
        {filteredComplaints.length === 0 && (
          <div className="rounded-2xl border border-[#E2D9C5] bg-white/95 p-8 text-center text-sm text-slate-500">
            {t.noComplaintsMatch}
          </div>
        )}
      </div>

      {/* Tablet & Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#E2D9C5] bg-white/95 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F0] text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#EAE2CE]">
              <tr>
                <th className="px-4 py-3">{t.colComplaintId}</th>
                <th className="px-4 py-3">{t.colTitle}</th>
                <th className="px-4 py-3">{t.colCategory}</th>
                <th className="px-4 py-3">{t.colLocation}</th>
                <th className="px-4 py-3">{t.colCitizenDate}</th>
                <th className="px-4 py-3">{t.colAiPriority}</th>
                <th className="px-4 py-3">{t.colDepartment}</th>
                <th className="px-4 py-3">{t.colOfficer}</th>
                <th className="px-4 py-3">{t.colStatus}</th>
                <th className="px-4 py-3">{t.colDeadline}</th>
                <th className="px-4 py-3 text-right">{t.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9D9]">
              {filteredComplaints.map((c) => {
                const effStatus = computeEffectiveStatus(c);
                return (
                  <tr key={c.id} className="hover:bg-[#FAF7F0]/80 transition">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-code font-bold text-[#101E32]">
                          {c.id}
                        </span>
                        {c.isRecurring && (
                          <span
                            title={`Linked to Civic Issue ${c.civicIssueId}`}
                            className="inline-flex items-center rounded bg-[#FEF3DD] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A5E0A]"
                          >
                            <RefreshCw className="mr-0.5 h-2.5 w-2.5" />
                            Rec
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#101E32] min-w-[200px]">
                      <p className="leading-snug">{c.title}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {translateCategory(c.category)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 min-w-[160px] leading-snug">
                      {c.location}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {formatShortDate(c.citizenDate)}
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={c.aiPriority} />
                    </td>
                    <td className="px-4 py-3 text-slate-700">{c.assignedDepartment}</td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {c.assignedOfficerName || (
                        <span className="italic text-slate-400">{t.unassigned}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={effStatus} />
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {formatShortDate(c.deadline)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => navigate(`/complaints/${c.id}`)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DFD7C4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#101E32] hover:bg-[#F5F1E8]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t.viewDetails}
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredComplaints.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-4 py-10 text-center text-sm text-slate-500">
                    {t.noComplaintsMatch}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
