import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  Copy,
  MapPin,
  RefreshCw,
  Sparkles,
  User,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { PriorityBadge, StatusBadge } from '../components/common/StatusBadge';
import { ComplaintMap } from '../components/maps/ComplaintMap';
import {
  computeEffectiveStatus,
  formatDateTime,
  formatShortDate,
  getOverdueDays,
} from '../utils/complaintUtils';
import { ComplaintStatus } from '../types';

export const ComplaintDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { complaints, recurringIssues, updateComplaintStatus } = usePortal();
  const { user } = useAuth();
  const { t, translateStatus, translateInvestigationStatus, localizeComplaint } = useLanguage();

  const rawComplaint = complaints.find((c) => c.id === id);
  const complaint = rawComplaint ? localizeComplaint(rawComplaint) : undefined;

  const [selectedStatus, setSelectedStatus] = useState<ComplaintStatus>(
    complaint?.status || 'In Progress'
  );

  React.useEffect(() => {
    if (complaint) {
      setSelectedStatus(complaint.status);
    }
  }, [complaint?.id, complaint?.status]);

  const [statusNotes, setStatusNotes] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  if (!complaint) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-base font-bold text-slate-900">{t.complaintNotFound}</h2>
        <p className="mt-1 text-xs text-slate-500">
          <span className="font-mono-code">{id}</span>
        </p>
        <button
          type="button"
          onClick={() => navigate('/complaints')}
          className="mt-4 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white"
        >
          {t.backToComplaints}
        </button>
      </div>
    );
  }

  const effectiveStatus = computeEffectiveStatus(complaint);
  const overdueDays = getOverdueDays(complaint);
  const relatedRecurrence = complaint.civicIssueId
    ? recurringIssues.find((r) => r.civicIssueId === complaint.civicIssueId)
    : undefined;

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStatus === 'Resolved' && !complaint.evidence) {
      setStatusFeedback(t.evidencePolicyBody);
      return;
    }
    setSavingStatus(true);
    setStatusFeedback(null);
    await updateComplaintStatus(
      complaint.id,
      selectedStatus,
      user?.name || 'Government Officer',
      statusNotes.trim() || undefined
    );
    setSavingStatus(false);
    setStatusNotes('');
    setStatusFeedback(`${translateStatus(selectedStatus)} — ${t.saveStatusUpdate}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.back}
        </button>

        <button
          type="button"
          onClick={() => navigate(`/resolution-evidence?complaintId=${complaint.id}`)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1a3f63]"
        >
          <Camera className="h-3.5 w-3.5" />
          {t.navEvidence}
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-[#0f2942]">
                {complaint.id}
              </span>
              <PriorityBadge priority={complaint.aiPriority} />
              <StatusBadge status={effectiveStatus} />
              {overdueDays > 0 && (
                <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
                  +{overdueDays}d
                </span>
              )}
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">{complaint.title}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {complaint.location} ({complaint.ward})
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {formatShortDate(complaint.citizenDate)}
              </span>
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
            <p className="text-slate-500">
              {t.resolutionDeadlineLabel} (SLA: {complaint.slaDays}d)
            </p>
            <p className="font-semibold text-slate-900">{formatShortDate(complaint.deadline)}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.citizenDescription}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {complaint.description}
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0f2942]">
                  <Sparkles className="h-4 w-4 text-blue-700" />
                  {t.aiClassificationTitle}
                </h3>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-blue-800 border border-blue-200">
                  {t.confidenceLabel}: {complaint.aiConfidence}%
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                {complaint.aiClassification}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {complaint.aiUrgencyExplanation}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.citizenPhotosTitle}
              </h3>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {complaint.citizenPhotos.map((photo, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                  >
                    <img
                      src={photo}
                      alt={`Citizen upload ${idx + 1} for ${complaint.id}`}
                      className="h-48 w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.locationMapTitle}
              </h3>
              <ComplaintMap complaints={[complaint]} heightClass="h-64" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs space-y-2.5">
              <h3 className="font-bold uppercase tracking-wider text-slate-500">
                {t.departmentAndOfficer}
              </h3>
              <div>
                <span className="text-slate-500">{t.departmentLabel}:</span>
                <p className="font-semibold text-slate-900">{complaint.assignedDepartment}</p>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <User className="h-4 w-4 text-slate-400" />
                <div>
                  <span className="text-slate-500">{t.assignedOfficerLabel}:</span>
                  <p className="font-semibold text-slate-900">
                    {complaint.assignedOfficerName || t.pendingAssignment}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
              <h3 className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-slate-500">
                <Copy className="h-3.5 w-3.5" />
                {t.duplicateComplaintsTitle}
              </h3>
              {complaint.duplicateComplaintIds.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {complaint.duplicateComplaintIds.map((dupId) => (
                    <span
                      key={dupId}
                      className="font-mono-code rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700"
                    >
                      {dupId}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-slate-500">{t.noDuplicates}</p>
              )}
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 text-xs">
              <h3 className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-amber-900">
                <RefreshCw className="h-3.5 w-3.5" />
                {t.recurrenceLinkTitle}
              </h3>
              {relatedRecurrence ? (
                <div className="mt-2 space-y-1.5">
                  <p className="font-semibold text-slate-900">
                    <span className="font-mono-code text-[#0f2942]">
                      {relatedRecurrence.civicIssueId}
                    </span>
                  </p>
                  <p className="text-slate-700">
                    {t.recurrenceCountLabel}: <strong>{relatedRecurrence.recurrenceCount}</strong> •{' '}
                    <strong>
                      {translateInvestigationStatus(relatedRecurrence.investigationStatus)}
                    </strong>
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/recurring-issues/${relatedRecurrence.civicIssueId}`)
                    }
                    className="mt-1 inline-flex items-center font-semibold text-blue-700 hover:underline"
                  >
                    {t.openRecurrenceInvestigation}
                  </button>
                </div>
              ) : (
                <p className="mt-1.5 text-slate-600">{t.noRecurrenceLinked}</p>
              )}
            </div>

            <form
              onSubmit={handleStatusUpdate}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 text-xs"
            >
              <h3 className="font-bold uppercase tracking-wider text-slate-500">
                {t.updateFieldStatus}
              </h3>
              {statusFeedback && (
                <div className="rounded-md border border-teal-200 bg-teal-50 p-2 text-teal-800">
                  {statusFeedback}
                </div>
              )}
              <div>
                <label htmlFor="detail-status" className="block font-medium text-slate-700">
                  {t.permitStatusTransition}
                </label>
                <select
                  id="detail-status"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as ComplaintStatus)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900"
                >
                  <option value="Pending">{translateStatus('Pending')}</option>
                  <option value="Assigned">{translateStatus('Assigned')}</option>
                  <option value="In Progress">{translateStatus('In Progress')}</option>
                  <option value="Pending Verification">
                    {translateStatus('Pending Verification')}
                  </option>
                  <option value="Resolved">{translateStatus('Resolved')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="detail-notes" className="block font-medium text-slate-700">
                  {t.officerProgressNote}
                </label>
                <textarea
                  id="detail-notes"
                  rows={2}
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  placeholder={t.progressNotePlaceholder}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={savingStatus}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-700 py-2 font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {savingStatus ? t.updating : t.saveStatusUpdate}
              </button>
            </form>

            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-slate-500">
                {t.auditHistoryTitle}
              </h3>
              <ol className="mt-3 space-y-3 border-l-2 border-slate-200 pl-3">
                {complaint.history.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span className="absolute -left-[17px] top-1 h-2 w-2 rounded-full bg-[#0f2942]" />
                    <p className="font-semibold text-slate-900">{entry.action}</p>
                    <p className="text-[11px] text-slate-500">
                      {entry.actor} ({entry.role}) • {formatDateTime(entry.timestamp)}
                    </p>
                    {entry.notes && (
                      <p className="mt-0.5 text-[11px] text-slate-600 italic">{entry.notes}</p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
