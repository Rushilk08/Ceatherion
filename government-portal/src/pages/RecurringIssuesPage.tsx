import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck, Eye, Info, RefreshCw } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { RecurrenceBadge } from '../components/common/StatusBadge';
import { formatShortDate } from '../utils/complaintUtils';
import { InvestigationStatus } from '../types';

const FILTER_STATUSES: Array<'All' | InvestigationStatus> = [
  'All',
  'Pending Review',
  'Under Investigation',
  'Completed',
];

export const RecurringIssuesPage: React.FC = () => {
  const { recurringIssues, isDemoMode, updateRecurringIssue } = usePortal();
  const { user } = useAuth();
  const { t, translateInvestigationStatus, localizeRecurringIssue } = useLanguage();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<'All' | InvestigationStatus>('All');
  const [actionDrafts, setActionDrafts] = useState<Record<string, string>>({});
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  // Show only repeatedly registered problems (recurrenceCount >= 2 with prior linked complaints)
  const repeatedProblems = useMemo(
    () =>
      recurringIssues
        .filter((r) => r.recurrenceCount >= 2 && r.previousComplaintIds.length > 0)
        .map(localizeRecurringIssue),
    [recurringIssues, localizeRecurringIssue]
  );

  const filteredIssues = useMemo(
    () =>
      statusFilter === 'All'
        ? repeatedProblems
        : repeatedProblems.filter((r) => r.investigationStatus === statusFilter),
    [repeatedProblems, statusFilter]
  );

  const handleSaveQuickAction = async (civicIssueId: string) => {
    const actionText = (actionDrafts[civicIssueId] || '').trim();
    if (!actionText) return;
    await updateRecurringIssue(
      civicIssueId,
      {
        investigationStatus: 'Under Investigation',
        correctiveAction: actionText,
        note: `Action taken: ${actionText}`,
      },
      user?.name || 'Government Officer',
      user?.roleLabel || 'Government Officer'
    );
    setActiveActionId(null);
    setActionDrafts((prev) => ({ ...prev, [civicIssueId]: '' }));
    setBannerMsg(`${civicIssueId} — ${t.markCompleted}`);
  };

  const handleMarkCompleted = async (civicIssueId: string) => {
    await updateRecurringIssue(
      civicIssueId,
      {
        investigationStatus: 'Completed',
        note: 'Action verified and repeated problem marked Completed.',
      },
      user?.name || 'Government Officer',
      user?.roleLabel || 'Government Officer'
    );
    setBannerMsg(`${civicIssueId} — ${t.completedLabel}`);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-bold">{t.recurrencePolicyTitle}</p>
              <p className="mt-1 leading-relaxed text-amber-900">{t.recurrencePolicyBody}</p>
            </div>
          </div>
          <span className="rounded-full border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900">
            {isDemoMode ? t.demoModeBadge : t.liveApiBadge}
          </span>
        </div>
      </div>

      {bannerMsg && (
        <div
          role="status"
          className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-800"
        >
          {bannerMsg}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <RefreshCw className="h-4 w-4 text-amber-600" />
            {t.repeatedProblemsTitle} ({filteredIssues.length})
          </h2>
          <p className="text-xs text-slate-500">{t.repeatedProblemsSub}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTER_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                statusFilter === status
                  ? 'bg-[#0f2942] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {status === 'All' ? t.all : translateInvestigationStatus(status)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredIssues.map((issue) => {
          const isCompleted = issue.investigationStatus === 'Completed';
          const hasActionTaken =
            Boolean(issue.correctiveAction) ||
            issue.investigationStatus === 'Under Investigation';

          return (
            <article
              key={issue.civicIssueId}
              className={`rounded-xl border bg-white p-4 sm:p-5 shadow-xs transition ${
                isCompleted
                  ? 'border-teal-200 bg-teal-50/15'
                  : 'border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-code rounded bg-[#0f2942] px-2.5 py-0.5 text-xs font-bold text-white">
                      {issue.civicIssueId}
                    </span>
                    <RecurrenceBadge level={issue.alertLevel} />
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-teal-300 bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.completedLabel}
                      </span>
                    ) : (
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {translateInvestigationStatus(issue.investigationStatus)}
                      </span>
                    )}
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                      {issue.recurrenceCount}x
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{issue.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {issue.location} ({issue.ward}) • <strong>{issue.departmentName}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveActionId(
                          activeActionId === issue.civicIssueId ? null : issue.civicIssueId
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0f2942] hover:bg-slate-100"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      {t.takeAction}
                    </button>
                  )}

                  {!isCompleted && hasActionTaken && (
                    <button
                      type="button"
                      onClick={() => handleMarkCompleted(issue.civicIssueId)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t.markCompleted}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => navigate(`/recurring-issues/${issue.civicIssueId}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1a3f63]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {t.investigate}
                  </button>
                </div>
              </div>

              {activeActionId === issue.civicIssueId && !isCompleted && (
                <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50/60 p-3.5 space-y-2.5">
                  <label
                    htmlFor={`quick-action-${issue.civicIssueId}`}
                    className="block text-xs font-bold text-[#0f2942]"
                  >
                    {t.recordActionLabel} {issue.civicIssueId}
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id={`quick-action-${issue.civicIssueId}`}
                      type="text"
                      value={actionDrafts[issue.civicIssueId] || ''}
                      onChange={(e) =>
                        setActionDrafts((prev) => ({
                          ...prev,
                          [issue.civicIssueId]: e.target.value,
                        }))
                      }
                      placeholder={t.recordActionPlaceholder}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveQuickAction(issue.civicIssueId)}
                      className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a3f63]"
                    >
                      {t.saveAction}
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="space-y-2 text-xs lg:col-span-6">
                  <div className="grid grid-cols-1 gap-2.5 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
                    <div>
                      <span className="text-slate-500">{t.prevComplaintIds}:</span>
                      <p className="font-mono-code font-semibold text-slate-900">
                        {issue.previousComplaintIds.join(', ')}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.newComplaintId}:</span>
                      <p className="font-mono-code font-semibold text-red-700">
                        {issue.newComplaintId}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.prevResolutionDate}:</span>
                      <p className="font-semibold text-slate-900">
                        {formatShortDate(issue.previousResolutionDate)}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.newComplaintDate}:</span>
                      <p className="font-semibold text-slate-900">
                        {formatShortDate(issue.newComplaintDate)} (
                        {issue.daysBetweenResolutionAndRecurrence}d)
                      </p>
                    </div>
                  </div>

                  {issue.correctiveAction && (
                    <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-2.5 text-teal-900">
                      <strong>{t.actionTakenLabel}:</strong> {issue.correctiveAction}
                    </div>
                  )}

                  <p className="rounded-lg border border-blue-100 bg-blue-50/50 p-3 leading-relaxed text-slate-700">
                    <strong className="text-[#0f2942]">{t.aiPatternInsight}: </strong>
                    {issue.aiPatternSummary}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:col-span-6">
                  <div>
                    <p className="mb-1 text-[11px] font-semibold text-slate-500">
                      {t.prevBeforeLabel}
                    </p>
                    <img
                      src={issue.previousBeforePhoto}
                      alt={`Previous before for ${issue.civicIssueId}`}
                      className="h-28 w-full rounded-lg border border-slate-200 object-cover"
                    />
                  </div>
                  <div>
                    <p className="mb-1 text-[11px] font-semibold text-teal-700">
                      {t.prevRepairLabel}
                    </p>
                    <img
                      src={issue.previousAfterPhoto}
                      alt={`Previous repair for ${issue.civicIssueId}`}
                      className="h-28 w-full rounded-lg border border-slate-200 object-cover"
                    />
                  </div>
                  <div>
                    <p className="mb-1 text-[11px] font-semibold text-red-700">
                      {t.newRecurrenceLabel}
                    </p>
                    <img
                      src={issue.newComplaintPhoto}
                      alt={`New report for ${issue.civicIssueId}`}
                      className="h-28 w-full rounded-lg border border-red-200 object-cover"
                    />
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        {filteredIssues.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            {t.noRepeatedMatch}
          </div>
        )}
      </div>
    </div>
  );
};
