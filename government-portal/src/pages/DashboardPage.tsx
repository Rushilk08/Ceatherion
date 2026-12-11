import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck,
  RefreshCw,
  Wrench,
} from 'lucide-react';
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
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { StatCard } from '../components/common/StatCard';
import { PriorityBadge, RecurrenceBadge, StatusBadge } from '../components/common/StatusBadge';
import {
  computeEffectiveStatus,
  formatShortDate,
  getOverdueDays,
  isComplaintOverdue,
} from '../utils/complaintUtils';

const PRIORITY_COLORS: Record<'High' | 'Low', string> = {
  High: '#D74747',
  Low: '#32866B',
};

export const DashboardPage: React.FC = () => {
  const { complaints, recurringIssues, notifications, analytics, isLoading } = usePortal();
  const { user } = useAuth();
  const {
    t,
    translateCategory,
    translatePriority,
    localizeComplaint,
    localizeRecurringIssue,
    localizeNotification,
  } = useLanguage();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const totalAssigned = complaints.filter((c) => Boolean(c.assignedOfficerId)).length;
    const pending = complaints.filter((c) => c.status === 'Pending' || c.status === 'Assigned').length;
    const inProgress = complaints.filter(
      (c) => c.status === 'In Progress' || c.status === 'Pending Verification'
    ).length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    const overdue = complaints.filter((c) => isComplaintOverdue(c)).length;
    const recurring = recurringIssues.filter(
      (r) => r.recurrenceCount >= 2 && r.previousComplaintIds.length > 0
    ).length;

    return { totalAssigned, pending, inProgress, resolved, overdue, recurring };
  }, [complaints, recurringIssues]);

  const categoryChartData = useMemo(() => {
    const map = new Map<string, number>();
    complaints.forEach((c) => {
      const label = translateCategory(c.category);
      map.set(label, (map.get(label) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [complaints, translateCategory]);

  const priorityChartData = useMemo(() => {
    const order: Array<'High' | 'Low'> = ['High', 'Low'];
    return order.map((level) => ({
      name: translatePriority(level),
      value: complaints.filter((c) => c.aiPriority === level).length,
      color: PRIORITY_COLORS[level],
    }));
  }, [complaints, translatePriority]);

  const overdueList = useMemo(
    () =>
      complaints
        .filter((c) => isComplaintOverdue(c))
        .sort((a, b) => getOverdueDays(b) - getOverdueDays(a)),
    [complaints]
  );

  const recentComplaints = useMemo(
    () =>
      [...complaints]
        .sort((a, b) => b.citizenDate.localeCompare(a.citizenDate))
        .slice(0, 6)
        .map(localizeComplaint),
    [complaints, localizeComplaint]
  );

  const recentNotifications = useMemo(
    () =>
      notifications
        .filter((n) => !user || n.targetRoles.includes(user.role))
        .slice(0, 4)
        .map(localizeNotification),
    [notifications, user, localizeNotification]
  );

  if (isLoading && complaints.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E2D9C5] bg-white/95 p-10 text-center text-sm text-slate-600 shadow-sm">
        {t.loadingDashboard}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <section
        aria-label="Dashboard Key Statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
      >
        <StatCard
          title={t.statAssigned}
          value={stats.totalAssigned}
          subtitle={`${complaints.length} ${t.totalTracked}`}
          icon={ClipboardList}
          tone="navy"
          onClick={() => navigate('/assigned-complaints')}
        />
        <StatCard
          title={t.statPending}
          value={stats.pending}
          subtitle={t.awaitingFieldAction}
          icon={Clock}
          tone="blue"
          onClick={() => navigate('/complaints?status=Pending')}
        />
        <StatCard
          title={t.statInProgress}
          value={stats.inProgress}
          subtitle={t.activeAndVerification}
          icon={Wrench}
          tone="orange"
          onClick={() => navigate('/complaints?status=In%20Progress')}
        />
        <StatCard
          title={t.statResolved}
          value={stats.resolved}
          subtitle={t.verifiedClosures}
          icon={CheckCircle2}
          tone="teal"
          onClick={() => navigate('/complaints?status=Resolved')}
        />
        <StatCard
          title={t.statOverdue}
          value={stats.overdue}
          subtitle={t.slaBreached}
          icon={AlertTriangle}
          tone="red"
          onClick={() => navigate('/overdue-complaints')}
        />
        <StatCard
          title={t.statRecurring}
          value={stats.recurring}
          subtitle={t.recurrenceIntel}
          icon={RefreshCw}
          tone="orange"
          onClick={() => navigate('/recurring-issues')}
        />
      </section>

      {/* Three-Column Alert Command Row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* LEFT: Recurring Issue Alerts */}
        <div className="rounded-2xl border border-[#F3D89F] bg-white/95 p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F5F1E8]">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#101E32]">
              <RefreshCw className="h-4 w-4 shrink-0 text-[#E9A02B]" />
              <span>{t.recurringAlerts}</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('/recurring-issues')}
              className="text-xs font-semibold text-[#32866B] hover:underline shrink-0"
            >
              {t.viewAll}
            </button>
          </div>
          <div className="mt-3.5 space-y-3">
            {recurringIssues
              .filter((r) => r.recurrenceCount >= 2 && r.previousComplaintIds.length > 0)
              .slice(0, 3)
              .map(localizeRecurringIssue)
              .map((issue) => (
                <div
                  key={issue.civicIssueId}
                  onClick={() => navigate(`/recurring-issues/${issue.civicIssueId}`)}
                  className="cursor-pointer rounded-xl border border-[#EAE2CE] bg-[#FAF7F0] p-3 transition hover:border-[#E9A02B] hover:bg-[#FEF8EC]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-code text-xs font-bold text-[#101E32]">
                      {issue.civicIssueId}
                    </span>
                    <RecurrenceBadge level={issue.alertLevel} />
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-[#101E32] leading-snug break-words">
                    {issue.title}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-slate-600">
                    {issue.daysBetweenResolutionAndRecurrence}d • {t.recurrenceCountLabel}:{' '}
                    {issue.recurrenceCount}x
                  </p>
                </div>
              ))}
          </div>
        </div>

        {/* MIDDLE: Overdue SLA Alerts */}
        <div className="rounded-2xl border border-[#F4C4C4] bg-white/95 p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F5F1E8]">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#101E32]">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#D74747]" />
              <span>{t.overdueAlerts}</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('/overdue-complaints')}
              className="text-xs font-semibold text-[#D74747] hover:underline shrink-0"
            >
              {t.monitorSlas}
            </button>
          </div>
          <div className="mt-3.5 space-y-3">
            {overdueList
              .slice(0, 3)
              .map(localizeComplaint)
              .map((c) => {
                const days = getOverdueDays(c);
                return (
                  <div
                    key={c.id}
                    onClick={() => navigate(`/complaints/${c.id}`)}
                    className="cursor-pointer rounded-xl border border-[#F4C4C4]/70 bg-[#FDF5F5] p-3 transition hover:border-[#D74747]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-code text-xs font-bold text-[#9B1C1C]">
                        {c.id}
                      </span>
                      <span className="rounded-md bg-[#D74747] px-2 py-0.5 text-[11px] font-bold text-white">
                        +{days}d
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-[#101E32] leading-snug break-words">
                      {c.title}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-600 leading-snug break-words">
                      {c.assignedDepartment} • {c.assignedOfficerName || t.unassigned}
                    </p>
                  </div>
                );
              })}
            {overdueList.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-500">{t.noOverdueCurrently}</p>
            )}
          </div>
        </div>

        {/* RIGHT: Recent Notifications */}
        <div className="rounded-2xl border border-[#E2D9C5] bg-white/95 p-5 shadow-sm transition hover:shadow-md">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F5F1E8]">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#101E32]">
              <Bell className="h-4 w-4 shrink-0 text-[#101E32]" />
              <span>{t.recentNotifications}</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className="text-xs font-semibold text-[#32866B] hover:underline shrink-0"
            >
              {t.inbox}
            </button>
          </div>
          <div className="mt-3.5 space-y-3">
            {recentNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => navigate('/notifications')}
                className={`cursor-pointer rounded-xl border p-3 transition ${
                  notif.read
                    ? 'border-[#EAE2CE] bg-white hover:bg-[#FAF7F0]'
                    : 'border-[#B7DBC9] bg-[#E7F2EC]/55 hover:bg-[#E7F2EC]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-[#101E32] leading-snug break-words">
                    {notif.title}
                  </p>
                  {!notif.read && (
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#32866B]" />
                  )}
                </div>
                <p className="mt-1 text-[11px] text-slate-600 leading-snug break-words">
                  {notif.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Analytics Charts Row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#E2D9C5] bg-white/95 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#101E32]">{t.complaintsByCategory}</h2>
          <p className="text-xs text-slate-500">{t.activeWardDist}</p>
          <div className="mt-3 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 8, right: 12, left: -16, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DEC9" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#101E32' }}
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#101E32' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF7F0',
                    borderColor: '#DFD7C4',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name={t.navComplaints} fill="#101E32" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2D9C5] bg-white/95 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#101E32]">{t.aiPriorityBreakdown}</h2>
          <p className="text-xs text-slate-500">{t.urgencyClassLevels}</p>
          <div className="mt-3 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {priorityChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF7F0',
                    borderColor: '#DFD7C4',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2D9C5] bg-white/95 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#101E32]">{t.monthlyResolutionTrend}</h2>
          <p className="text-xs text-slate-500">{t.reportedVsResolved}</p>
          <div className="mt-3 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={analytics?.monthlyTrends || []}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DEC9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#101E32' }} />
                <YAxis tick={{ fontSize: 11, fill: '#101E32' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF7F0',
                    borderColor: '#DFD7C4',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="reported"
                  name={t.navComplaints}
                  stroke="#101E32"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="resolved"
                  name={t.statResolved}
                  stroke="#32866B"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Recent Complaints Table */}
      <section className="rounded-2xl border border-[#E2D9C5] bg-white/95 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE2CE] bg-[#FAF7F0] px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#101E32]">
              <FileCheck className="h-4 w-4 text-[#32866B]" />
              {t.recentGrievances}
            </h2>
            <p className="text-xs text-slate-600">{t.recentGrievancesSub}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/complaints')}
            className="rounded-xl bg-[#101E32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1B2F4D]"
          >
            {t.openComplaintMgmt}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F0] text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#EAE2CE]">
              <tr>
                <th className="px-4 py-3">{t.colComplaintId}</th>
                <th className="px-4 py-3">{t.colTitleCategory}</th>
                <th className="px-4 py-3">{t.colLocation}</th>
                <th className="px-4 py-3">{t.colAiPriority}</th>
                <th className="px-4 py-3">{t.colOfficer}</th>
                <th className="px-4 py-3">{t.colStatus}</th>
                <th className="px-4 py-3">{t.colDeadline}</th>
                <th className="px-4 py-3 text-right">{t.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9D9]">
              {recentComplaints.map((c) => {
                const effStatus = computeEffectiveStatus(c);
                return (
                  <tr key={c.id} className="hover:bg-[#FAF7F0]/80 transition">
                    <td className="px-4 py-3 font-mono-code font-bold text-[#101E32] whitespace-nowrap">
                      {c.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#101E32] leading-snug">{c.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {translateCategory(c.category)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{c.location}</td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={c.aiPriority} />
                    </td>
                    <td className="px-4 py-3 text-slate-700">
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
                        className="rounded-lg border border-[#DFD7C4] bg-white px-3 py-1.5 text-xs font-semibold text-[#101E32] hover:bg-[#F5F1E8]"
                      >
                        {t.viewDetails}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
