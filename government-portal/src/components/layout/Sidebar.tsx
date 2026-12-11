import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  Briefcase,
  Camera,
  ClipboardCheck,
  FileBarChart,
  FileText,
  Landmark,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortal } from '../../context/PortalContext';
import { useLanguage } from '../../context/LanguageContext';
import { isComplaintOverdue } from '../../utils/complaintUtils';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const { user, logout } = useAuth();
  const { complaints, recurringIssues } = usePortal();
  const { t } = useLanguage();

  const overdueCount = complaints.filter((c) => isComplaintOverdue(c)).length;
  const openRecurrenceCount = recurringIssues.filter(
    (r) => r.recurrenceCount >= 2 && r.investigationStatus !== 'Completed'
  ).length;

  const navItems = [
    { to: '/dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { to: '/complaints', label: t.navComplaints, icon: FileText },
    { to: '/assigned-complaints', label: t.navAssigned, icon: Briefcase },
    { to: '/resolution-evidence', label: t.navEvidence, icon: Camera },
    {
      to: '/recurring-issues',
      label: t.navRecurring,
      icon: RefreshCw,
      badge: openRecurrenceCount > 0 ? openRecurrenceCount : undefined,
      badgeColor: 'bg-[#E9A02B]/25 text-[#FCD38D] border border-[#E9A02B]/40',
    },
    {
      to: '/overdue-complaints',
      label: t.navOverdue,
      icon: AlertTriangle,
      badge: overdueCount > 0 ? overdueCount : undefined,
      badgeColor: 'bg-[#D74747]/25 text-[#FCA5A5] border border-[#D74747]/40',
    },
    { to: '/reports', label: t.navReports, icon: FileBarChart },
    { to: '/settings', label: t.navSettings, icon: Settings },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-[#1A2E4B] text-white border-l-4 border-[#32866B] shadow-sm'
        : 'text-slate-300 hover:bg-white/8 hover:text-white'
    }`;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-[#0B1728]/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary Sidebar Navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-gradient-to-b from-[#0B1728] to-[#101E32] text-white shadow-xl transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#32866B]/20 text-[#6EE7B7] border border-[#32866B]/40">
              <Landmark className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm font-bold tracking-tight text-white">
                {t.appName}
              </span>
              <span className="block text-[11px] font-medium text-[#E7F2EC]/80 leading-snug">
                {t.portalSubtitle}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={linkClass}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-white" aria-hidden="true" />
                  <span className="leading-snug break-words">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${item.badgeColor}`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Quick Officer Info & Logout */}
        <div className="border-t border-white/10 p-3.5">
          {user && (
            <div className="mb-3 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-9 w-9 shrink-0 rounded-full object-cover border border-[#32866B]/60"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#32866B]/25 text-[#6EE7B7]">
                  <ClipboardCheck className="h-4 w-4" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white leading-snug break-words">
                  {user.name}
                </p>
                <p className="mt-0.5 text-[11px] text-[#E7F2EC]/75 leading-snug break-words">
                  {t.officerChip} • {user.badgeNumber}
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-[#D74747]/20 hover:text-red-100"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.navLogout}</span>
          </button>
        </div>
      </aside>
    </>
  );
};
