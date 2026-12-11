import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, BellRing, Send, SlidersHorizontal } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { PriorityBadge } from '../components/common/StatusBadge';
import {
  formatShortDate,
  getOverdueBucket,
  getOverdueDays,
  isComplaintOverdue,
  OverdueBucket,
} from '../utils/complaintUtils';

export const OverdueComplaintsPage: React.FC = () => {
  const {
    complaints,
    slaConfig,
    updateSlaConfig,
    escalateComplaint,
    notifyAuthorityOnOverdue,
  } = usePortal();
  const { user } = useAuth();
  const { t, translatePriority, localizeComplaint } = useLanguage();
  const navigate = useNavigate();

  const [bucketFilter, setBucketFilter] = useState<'all' | OverdueBucket>('all');
  const [showSlaConfig, setShowSlaConfig] = useState(false);
  const [draftSla, setDraftSla] = useState(slaConfig);
  const [escalationTargetId, setEscalationTargetId] = useState<string | null>(null);
  const [escalationReason, setEscalationReason] = useState('');
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const overdueItems = useMemo(() => {
    return complaints
      .filter((c) => isComplaintOverdue(c))
      .map((c) => {
        const overdueDays = getOverdueDays(c);
        return {
          complaint: localizeComplaint(c),
          overdueDays,
          bucket: getOverdueBucket(overdueDays),
        };
      })
      .sort((a, b) => b.overdueDays - a.overdueDays);
  }, [complaints, localizeComplaint]);

  const filteredItems = useMemo(() => {
    if (bucketFilter === 'all') return overdueItems;
    return overdueItems.filter((item) => item.bucket === bucketFilter);
  }, [overdueItems, bucketFilter]);

  const counts = useMemo(
    () => ({
      all: overdueItems.length,
      '1-3': overdueItems.filter((i) => i.bucket === '1-3').length,
      '4-7': overdueItems.filter((i) => i.bucket === '4-7').length,
      '7+': overdueItems.filter((i) => i.bucket === '7+').length,
    }),
    [overdueItems]
  );

  const handleSaveSla = (e: React.FormEvent) => {
    e.preventDefault();
    updateSlaConfig(draftSla);
    setShowSlaConfig(false);
    setActionBanner(t.applyPolicy);
  };

  const handleNotifyAuthority = async (complaintId: string) => {
    await notifyAuthorityOnOverdue(complaintId, user?.name || 'Officer');
    setActionBanner(`${complaintId} — ${t.notifyAuthority}`);
  };

  const handleEscalateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalationTargetId) return;
    await escalateComplaint(
      escalationTargetId,
      'Department Directorate',
      escalationReason.trim() || 'SLA deadline exceeded.',
      user?.name || 'Officer'
    );
    setActionBanner(`${escalationTargetId} — ${t.escalated}`);
    setEscalationTargetId(null);
    setEscalationReason('');
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-red-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-red-50 p-2.5 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {t.overdueMonitoringTitle} ({overdueItems.length})
              </h2>
              <p className="text-xs text-slate-500">{t.overdueMonitoringSub}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSlaConfig((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0f2942] hover:bg-slate-100"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {t.configureSla}
          </button>
        </div>

        {showSlaConfig && (
          <form
            onSubmit={handleSaveSla}
            className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#E2D9C5] bg-[#FAF7F0] p-4 sm:grid-cols-3"
          >
            {(['High', 'Low'] as const).map((tier) => (
              <div key={tier}>
                <label className="block text-[11px] font-semibold text-[#101E32]">
                  {translatePriority(tier)} SLA
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={draftSla[tier]}
                  onChange={(e) =>
                    setDraftSla({ ...draftSla, [tier]: Number(e.target.value) || 1 })
                  }
                  className="mt-1 w-full rounded-lg border border-[#DFD7C4] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-lg bg-[#101E32] py-2 text-xs font-semibold text-white hover:bg-[#1B2F4D]"
              >
                {t.applyPolicy}
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
          {[
            { key: 'all', label: `${t.all} (${counts.all})` },
            { key: '1-3', label: `${t.overdue1to3} (${counts['1-3']})` },
            { key: '4-7', label: `${t.overdue4to7} (${counts['4-7']})` },
            { key: '7+', label: `${t.overdue7Plus} (${counts['7+']})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setBucketFilter(tab.key as 'all' | OverdueBucket)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                bucketFilter === tab.key
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {actionBanner && (
        <div
          role="status"
          className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-800"
        >
          {actionBanner}
        </div>
      )}

      {escalationTargetId && (
        <form
          onSubmit={handleEscalateSubmit}
          className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-rose-900">
              {t.escalate}: {escalationTargetId}
            </h3>
            <button
              type="button"
              onClick={() => setEscalationTargetId(null)}
              className="text-xs font-semibold text-slate-600 hover:underline"
            >
              {t.cancel}
            </button>
          </div>
          <textarea
            rows={2}
            value={escalationReason}
            onChange={(e) => setEscalationReason(e.target.value)}
            placeholder={t.progressNotePlaceholder}
            className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs"
            required
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
          >
            <Send className="h-3.5 w-3.5" />
            {t.confirmEscalation}
          </button>
        </form>
      )}

      <div className="space-y-3 md:hidden">
        {filteredItems.map(({ complaint, overdueDays }) => (
          <div
            key={complaint.id}
            className="rounded-xl border border-red-200 bg-white p-4 shadow-xs space-y-2.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigate(`/complaints/${complaint.id}`)}
                className="font-mono-code font-bold text-[#0f2942] hover:underline"
              >
                {complaint.id}
              </button>
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 font-bold text-red-800">
                <AlertTriangle className="h-3 w-3" />
                +{overdueDays}d
              </span>
            </div>
            <p className="text-sm font-bold text-slate-900">{complaint.title}</p>
            <p className="text-slate-600">
              {complaint.assignedDepartment} • {complaint.location}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
              <PriorityBadge priority={complaint.aiPriority} />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleNotifyAuthority(complaint.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700"
                >
                  <BellRing className="h-3 w-3" />
                  {t.notifyAuthority}
                </button>
                <button
                  type="button"
                  disabled={complaint.isEscalated}
                  onClick={() => setEscalationTargetId(complaint.id)}
                  className="inline-flex items-center gap-1 rounded-md bg-red-600 px-2.5 py-1.5 font-semibold text-white disabled:bg-slate-300"
                >
                  {complaint.isEscalated ? t.escalated : t.escalate}
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            {t.noOverdueBucket}
          </div>
        )}
      </div>

      <div className="hidden md:block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">{t.colComplaintId}</th>
                <th className="px-4 py-3">{t.colTitle}</th>
                <th className="px-4 py-3">{t.colDepartment}</th>
                <th className="px-4 py-3">{t.colOfficer}</th>
                <th className="px-4 py-3">{t.colAiPriority}</th>
                <th className="px-4 py-3">{t.colDeadline}</th>
                <th className="px-4 py-3">{t.colOverdueDays}</th>
                <th className="px-4 py-3 text-right">{t.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredItems.map(({ complaint, overdueDays }) => (
                <tr key={complaint.id} className="hover:bg-red-50/30">
                  <td className="px-4 py-3 font-mono-code font-bold text-[#0f2942]">
                    <button
                      type="button"
                      onClick={() => navigate(`/complaints/${complaint.id}`)}
                      className="hover:underline"
                    >
                      {complaint.id}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{complaint.title}</p>
                    <p className="text-[11px] text-slate-500">{complaint.location}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{complaint.assignedDepartment}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {complaint.assignedOfficerName || t.unassigned}
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={complaint.aiPriority} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatShortDate(complaint.deadline)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 font-bold text-red-800">
                      <AlertTriangle className="h-3 w-3" />
                      +{overdueDays}d
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => handleNotifyAuthority(complaint.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <BellRing className="h-3 w-3" />
                      {t.notifyAuthority}
                    </button>
                    <button
                      type="button"
                      disabled={complaint.isEscalated}
                      onClick={() => setEscalationTargetId(complaint.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:bg-slate-300"
                    >
                      {complaint.isEscalated ? t.escalated : t.escalate}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-500">
                    {t.noOverdueBucket}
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
