import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ClipboardEdit, RefreshCw } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { RecurrenceBadge } from '../components/common/StatusBadge';
import { InvestigationStatus } from '../types';
import { formatDateTime, formatShortDate } from '../utils/complaintUtils';

export const RecurringIssueDetailPage: React.FC = () => {
  const { civicIssueId } = useParams<{ civicIssueId: string }>();
  const navigate = useNavigate();
  const { recurringIssues, updateRecurringIssue } = usePortal();
  const { user } = useAuth();
  const { t, translateInvestigationStatus, localizeRecurringIssue } = useLanguage();

  const rawIssue = recurringIssues.find((r) => r.civicIssueId === civicIssueId);
  const issue = rawIssue ? localizeRecurringIssue(rawIssue) : undefined;

  const [investigationStatus, setInvestigationStatus] = useState<InvestigationStatus>(
    issue?.investigationStatus || 'Under Investigation'
  );
  const [note, setNote] = useState('');
  const [correctiveAction, setCorrectiveAction] = useState(issue?.correctiveAction || '');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!issue) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-base font-bold text-slate-900">{t.noRepeatedMatch}</h2>
        <button
          type="button"
          onClick={() => navigate('/recurring-issues')}
          className="mt-4 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white"
        >
          {t.backToRecurrenceMonitor}
        </button>
      </div>
    );
  }

  const handleSaveInvestigation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateRecurringIssue(
      issue.civicIssueId,
      {
        investigationStatus,
        note: note.trim() || undefined,
        correctiveAction: correctiveAction.trim() || undefined,
      },
      user?.name || 'Officer',
      user?.roleLabel || 'Government Officer'
    );
    setSaving(false);
    setNote('');
    setFeedback(t.saveInvestigationUpdate);
  };

  const handleMarkCompleted = async () => {
    setSaving(true);
    await updateRecurringIssue(
      issue.civicIssueId,
      {
        investigationStatus: 'Completed',
        note: 'Field action executed and repeated problem marked Completed.',
      },
      user?.name || 'Officer',
      user?.roleLabel || 'Government Officer'
    );
    setInvestigationStatus('Completed');
    setSaving(false);
    setFeedback(t.completedLabel);
  };

  const hasActionTaken =
    Boolean(issue.correctiveAction) ||
    issue.investigationStatus === 'Under Investigation';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/recurring-issues')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.backToRecurrenceMonitor}
        </button>

        {issue.investigationStatus !== 'Completed' && hasActionTaken && (
          <button
            type="button"
            disabled={saving}
            onClick={handleMarkCompleted}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:bg-slate-300"
          >
            <CheckCircle2 className="h-4 w-4" />
            {t.markCompleted}
          </button>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code rounded bg-[#0f2942] px-2.5 py-0.5 text-xs font-bold text-white">
                {issue.civicIssueId}
              </span>
              <RecurrenceBadge level={issue.alertLevel} />
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                {issue.recurrenceCount}x
              </span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">{issue.title}</h2>
            <p className="text-xs text-slate-500">
              {issue.location} ({issue.ward}) • <strong>{issue.departmentName}</strong> •{' '}
              <strong>{issue.assignedOfficerName}</strong>
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
            <p className="text-slate-500">{t.currentStatusLabel}</p>
            <p className="font-bold text-[#0f2942]">
              {translateInvestigationStatus(issue.investigationStatus)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <span className="text-slate-500">{t.prevComplaintIds}</span>
            <p className="mt-1 font-mono-code font-bold text-slate-900">
              {issue.previousComplaintIds.join(', ')}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <span className="text-slate-500">{t.prevResolutionDate}</span>
            <p className="mt-1 font-bold text-slate-900">
              {formatShortDate(issue.previousResolutionDate)}
            </p>
          </div>
          <div className="rounded-lg border border-red-200 bg-red-50/50 p-3">
            <span className="text-red-700">{t.newComplaintId}</span>
            <p className="mt-1 font-mono-code font-bold text-red-900">
              {issue.newComplaintId}
            </p>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
            <span className="text-amber-800">{t.timeUntilRecurrence}</span>
            <p className="mt-1 font-bold text-amber-950">
              {issue.daysBetweenResolutionAndRecurrence} {t.daysAfterClosure}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-xs">
          <h3 className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#0f2942]">
            <RefreshCw className="h-4 w-4 text-blue-700" />
            {t.aiPatternInsight}
          </h3>
          <p className="mt-1.5 leading-relaxed text-slate-700">{issue.aiPatternSummary}</p>
        </div>

        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            {t.evidenceComparisonTitle}
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 p-2.5">
              <p className="mb-1.5 text-xs font-semibold text-slate-700">
                1. {issue.previousComplaintIds[0]}
              </p>
              <img
                src={issue.previousBeforePhoto}
                alt="Previous citizen photo"
                className="h-44 w-full rounded object-cover"
              />
            </div>
            <div className="rounded-lg border border-teal-200 bg-teal-50/30 p-2.5">
              <p className="mb-1.5 text-xs font-semibold text-teal-800">
                2. {t.prevRepairLabel} ({formatShortDate(issue.previousResolutionDate)})
              </p>
              <img
                src={issue.previousAfterPhoto}
                alt="Previous repair evidence"
                className="h-44 w-full rounded object-cover"
              />
            </div>
            <div className="rounded-lg border border-red-200 bg-red-50/30 p-2.5">
              <p className="mb-1.5 text-xs font-semibold text-red-800">
                3. {issue.newComplaintId} ({formatShortDate(issue.newComplaintDate)})
              </p>
              <img
                src={issue.newComplaintPhoto}
                alt="New recurrence evidence"
                className="h-44 w-full rounded object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveInvestigation}
          className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4 lg:col-span-7"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ClipboardEdit className="h-4 w-4 text-[#0f2942]" />
            {t.investigationLogTitle}
          </h3>

          {feedback && (
            <div role="status" className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800">
              {feedback}
            </div>
          )}

          <div>
            <label htmlFor="inv-status" className="block text-xs font-semibold text-slate-700">
              {t.investigationStatusLabel}
            </label>
            <select
              id="inv-status"
              value={investigationStatus}
              onChange={(e) => setInvestigationStatus(e.target.value as InvestigationStatus)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="Pending Review">
                {translateInvestigationStatus('Pending Review')}
              </option>
              <option value="Under Investigation">
                {translateInvestigationStatus('Under Investigation')}
              </option>
              <option value="Completed">{translateInvestigationStatus('Completed')}</option>
            </select>
          </div>

          <div>
            <label htmlFor="inv-corrective" className="block text-xs font-semibold text-slate-700">
              {t.actionTakenInputLabel}
            </label>
            <input
              id="inv-corrective"
              type="text"
              value={correctiveAction}
              onChange={(e) => setCorrectiveAction(e.target.value)}
              placeholder={t.recordActionPlaceholder}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="inv-note" className="block text-xs font-semibold text-slate-700">
              {t.addInvestigationNote}
            </label>
            <textarea
              id="inv-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.progressNotePlaceholder}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f2942] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1a3f63] disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            {saving ? t.updating : t.saveInvestigationUpdate}
          </button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs lg:col-span-5">
          <h3 className="text-sm font-bold text-slate-900">{t.completeIssueHistory}</h3>
          <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-3 text-xs">
            {issue.investigationNotes.map((entry) => (
              <li key={entry.id} className="relative">
                <span className="absolute -left-[17px] top-1 h-2 w-2 rounded-full bg-[#0f2942]" />
                <p className="font-semibold text-slate-900">{entry.action}</p>
                <p className="text-[11px] text-slate-500">
                  {entry.actor} ({entry.role}) • {formatDateTime(entry.timestamp)}
                </p>
                {entry.notes && <p className="mt-0.5 text-slate-600">{entry.notes}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
};
