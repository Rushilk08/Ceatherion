import React, { useMemo, useState } from 'react';
import { Calendar, Download, Printer, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortal } from '../context/PortalContext';
import { useLanguage } from '../context/LanguageContext';
import { ComplaintMap } from '../components/maps/ComplaintMap';
import { StatCard } from '../components/common/StatCard';
import { exportRowsToCsv, isComplaintOverdue } from '../utils/complaintUtils';

type DatePreset = '7d' | '30d' | '6m' | 'custom';

const PRIORITY_COLORS: Record<'High' | 'Low', string> = {
  High: '#D74747',
  Low: '#32866B',
};

export const AnalyticsPage: React.FC = () => {
  const { complaints, recurringIssues, analytics } = usePortal();
  const { t, translatePriority, localizeComplaint, localizeDepartment } = useLanguage();
  const [datePreset, setDatePreset] = useState<DatePreset>('6m');
  const [customStart, setCustomStart] = useState<string>('');
  const [customEnd, setCustomEnd] = useState<string>('');

  const filteredComplaints = useMemo(() => {
    const now = new Date();
    return complaints.filter((c) => {
      const cDate = new Date(c.citizenDate);
      if (datePreset === '7d') {
        const min = new Date(now);
        min.setDate(now.getDate() - 7);
        return cDate >= min;
      }
      if (datePreset === '30d') {
        const min = new Date(now);
        min.setDate(now.getDate() - 30);
        return cDate >= min;
      }
      if (datePreset === 'custom') {
        if (customStart && cDate < new Date(customStart)) return false;
        if (customEnd && cDate > new Date(customEnd)) return false;
      }
      return true;
    });
  }, [complaints, datePreset, customStart, customEnd]);

  const priorityData = useMemo(() => {
    return (['High', 'Low'] as const).map((level) => ({
      name: translatePriority(level),
      value: filteredComplaints.filter((c) => c.aiPriority === level).length,
      color: PRIORITY_COLORS[level],
    }));
  }, [filteredComplaints, translatePriority]);

  const resolvedVsPending = useMemo(() => {
    const resolved = filteredComplaints.filter((c) => c.status === 'Resolved').length;
    const pending = filteredComplaints.length - resolved;
    return [
      { name: t.statResolved, value: resolved, color: '#32866B' },
      { name: t.statPending, value: pending, color: '#101E32' },
    ];
  }, [filteredComplaints, t]);

  const localizedDepartmentStats = useMemo(
    () =>
      (analytics?.departmentStats || []).map((d) => ({
        ...d,
        department: localizeDepartment(d.department),
      })),
    [analytics, localizeDepartment]
  );

  const recurrencePct = useMemo(() => {
    if (filteredComplaints.length === 0) return analytics?.recurrenceRatePct ?? 0;
    const recCount = filteredComplaints.filter((c) => c.isRecurring).length;
    return Number(((recCount / filteredComplaints.length) * 100).toFixed(1));
  }, [filteredComplaints, analytics]);

  const handleExportCsv = () => {
    const headers = [
      'Complaint ID',
      'Title',
      'Category',
      'Location',
      'Priority',
      'Department',
      'Status',
      'Deadline',
      'Overdue',
      'Recurring',
    ];
    const rows = filteredComplaints.map((c) => [
      c.id,
      c.title,
      c.category,
      c.location,
      c.aiPriority,
      c.assignedDepartment,
      c.status,
      c.deadline,
      isComplaintOverdue(c) ? 'Yes' : 'No',
      c.isRecurring ? 'Yes' : 'No',
    ]);
    exportRowsToCsv(`civicpulse-analytics-${datePreset}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Calendar className="h-4 w-4 text-[#0f2942]" />
          {(
            [
              { id: '7d', label: t.last7Days },
              { id: '30d', label: t.last30Days },
              { id: '6m', label: t.last6Months },
              { id: 'custom', label: t.customRange },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDatePreset(opt.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                datePreset === opt.id
                  ? 'bg-[#0f2942] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}

          {datePreset === 'custom' && (
            <div className="flex items-center gap-2 pl-2 text-xs">
              <input
                type="date"
                aria-label="Start date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded border border-slate-300 px-2 py-1"
              />
              <span>–</span>
              <input
                type="date"
                aria-label="End date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded border border-slate-300 px-2 py-1"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0f2942] hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            {t.exportCsv}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1a3f63]"
          >
            <Printer className="h-3.5 w-3.5" />
            {t.printSavePdf}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title={t.filteredComplaints}
          value={filteredComplaints.length}
          subtitle={datePreset.toUpperCase()}
          icon={TrendingUp}
          tone="navy"
        />
        <StatCard
          title={t.avgResolutionTime}
          value={`${analytics?.avgResolutionDays ?? 2.7}d`}
          icon={TrendingUp}
          tone="blue"
        />
        <StatCard
          title={t.recurringIssueShare}
          value={`${recurrencePct}%`}
          subtitle={`${recurringIssues.length}`}
          icon={TrendingUp}
          tone="orange"
        />
        <StatCard
          title={t.resolutionDurability}
          value={`${analytics?.durabilityRatePct ?? 90.6}%`}
          icon={TrendingUp}
          tone="teal"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">{t.monthlyTrendsChart}</h3>
          <div className="mt-3 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics?.monthlyTrends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="reported" name={t.navComplaints} stroke="#0f2942" strokeWidth={2} />
                <Line type="monotone" dataKey="resolved" name={t.statResolved} stroke="#0d9488" strokeWidth={2} />
                <Line type="monotone" dataKey="overdue" name={t.statOverdue} stroke="#dc2626" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">{t.deptWorkloadChart}</h3>
          <div className="mt-3 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={localizedDepartmentStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="department"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v: string) => v.split(' ')[0]}
                />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="resolved" name={t.statResolved} fill="#0d9488" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name={t.statPending} fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">{t.priorityAndResolutionSplit}</h3>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={66}
                  >
                    {priorityData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={resolvedVsPending}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={66}
                  >
                    {resolvedVsPending.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">{t.durabilityVsRecurrenceChart}</h3>
          <div className="mt-3 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics?.durabilityTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="durabilityPct"
                  name={`${t.resolutionDurability} %`}
                  stroke="#0d9488"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="recurrencePct"
                  name={`${t.statRecurring} %`}
                  stroke="#d97706"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-900">{t.mysuruHeatmapTitle}</h3>
          <p className="text-xs text-slate-500">{t.mysuruHeatmapSub}</p>
        </div>
        <ComplaintMap complaints={filteredComplaints.map(localizeComplaint)} heightClass="h-80" heatmapMode />
      </div>
    </div>
  );
};
