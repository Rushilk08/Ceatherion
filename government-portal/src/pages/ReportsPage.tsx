import React, { useState } from 'react';
import { Download, FileBarChart, Printer } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useLanguage } from '../context/LanguageContext';
import { exportRowsToCsv, getOverdueDays, isComplaintOverdue } from '../utils/complaintUtils';

export const ReportsPage: React.FC = () => {
  const { complaints, recurringIssues, analytics } = usePortal();
  const { t, localizeDepartment } = useLanguage();
  const [lastExported, setLastExported] = useState<string | null>(null);

  const exportComplaintsCsv = () => {
    exportRowsToCsv(
      'civicpulse-all-complaints-report.csv',
      ['ID', 'Title', 'Category', 'Location', 'Priority', 'Department', 'Officer', 'Status', 'Deadline'],
      complaints.map((c) => [
        c.id,
        c.title,
        c.category,
        c.location,
        c.aiPriority,
        c.assignedDepartment,
        c.assignedOfficerName || 'Unassigned',
        c.status,
        c.deadline,
      ])
    );
    setLastExported(`${t.report1Title} — CSV`);
  };

  const exportOverdueCsv = () => {
    const overdue = complaints.filter((c) => isComplaintOverdue(c));
    exportRowsToCsv(
      'civicpulse-overdue-sla-report.csv',
      ['ID', 'Title', 'Department', 'Officer', 'Deadline', 'Overdue Days', 'Escalated'],
      overdue.map((c) => [
        c.id,
        c.title,
        c.assignedDepartment,
        c.assignedOfficerName || 'Unassigned',
        c.deadline,
        getOverdueDays(c),
        c.isEscalated ? 'Yes' : 'No',
      ])
    );
    setLastExported(`${t.report2Title} — CSV`);
  };

  const exportRecurrenceCsv = () => {
    exportRowsToCsv(
      'civicpulse-recurrence-audit-report.csv',
      [
        'Civic Issue ID',
        'Title',
        'Location',
        'Previous IDs',
        'New ID',
        'Recurrence Count',
        'Gap Days',
        'Alert Level',
        'Status',
      ],
      recurringIssues.map((r) => [
        r.civicIssueId,
        r.title,
        r.location,
        r.previousComplaintIds.join('; '),
        r.newComplaintId,
        r.recurrenceCount,
        r.daysBetweenResolutionAndRecurrence,
        r.alertLevel,
        r.investigationStatus,
      ])
    );
    setLastExported(`${t.report3Title} — CSV`);
  };

  const reportCards = [
    {
      title: t.report1Title,
      description: t.report1Desc,
      count: `${complaints.length}`,
      onExport: exportComplaintsCsv,
    },
    {
      title: t.report2Title,
      description: t.report2Desc,
      count: `${complaints.filter((c) => isComplaintOverdue(c)).length}`,
      onExport: exportOverdueCsv,
    },
    {
      title: t.report3Title,
      description: t.report3Desc,
      count: `${recurringIssues.length}`,
      onExport: exportRecurrenceCsv,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <FileBarChart className="h-5 w-5 text-[#0f2942]" />
            {t.reportsTitle}
          </h2>
          <p className="text-xs text-slate-500">{t.reportsSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a3f63]"
        >
          <Printer className="h-4 w-4" />
          {t.printSavePdf}
        </button>
      </div>

      {lastExported && (
        <div role="status" className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-800">
          {lastExported}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {reportCards.map((card) => (
          <div
            key={card.title}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800">
                {card.count}
              </span>
              <h3 className="mt-3 text-sm font-bold text-slate-900">{card.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{card.description}</p>
            </div>
            <button
              type="button"
              onClick={card.onExport}
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0f2942] hover:bg-blue-50"
            >
              <Download className="h-3.5 w-3.5" />
              {t.downloadCsv}
            </button>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <h3 className="mb-3 text-sm font-bold text-slate-900">{t.deptSummaryTableTitle}</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2.5">{t.colDepartment}</th>
                <th className="px-3 py-2.5">{t.totalTracked}</th>
                <th className="px-3 py-2.5">{t.statResolved}</th>
                <th className="px-3 py-2.5">{t.statPending}</th>
                <th className="px-3 py-2.5">{t.statOverdue}</th>
                <th className="px-3 py-2.5">{t.statRecurring}</th>
                <th className="px-3 py-2.5">{t.avgResolutionTime}</th>
                <th className="px-3 py-2.5">{t.resolutionDurability}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {(analytics?.departmentStats || []).map((dept) => (
                <tr key={dept.department}>
                  <td className="px-3 py-2.5 font-semibold text-slate-900">
                    {localizeDepartment(dept.department)}
                  </td>
                  <td className="px-3 py-2.5">{dept.total}</td>
                  <td className="px-3 py-2.5">{dept.resolved}</td>
                  <td className="px-3 py-2.5">{dept.pending}</td>
                  <td className="px-3 py-2.5">{dept.overdue}</td>
                  <td className="px-3 py-2.5">{dept.recurring}</td>
                  <td className="px-3 py-2.5">{dept.avgResolutionDays}d</td>
                  <td className="px-3 py-2.5 font-semibold text-teal-700">{dept.durabilityRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
