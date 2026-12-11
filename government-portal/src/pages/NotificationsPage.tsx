import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Camera,
  Check,
  CheckCheck,
  RefreshCw,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { NotificationType } from '../types';
import { formatDateTime } from '../utils/complaintUtils';

const TYPE_META: Record<
  NotificationType,
  { icon: React.ComponentType<{ className?: string }>; badgeClass: string }
> = {
  assignment: { icon: UserPlus, badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  critical: { icon: AlertTriangle, badgeClass: 'bg-red-50 text-red-700 border-red-200' },
  overdue: { icon: AlertTriangle, badgeClass: 'bg-orange-50 text-orange-700 border-orange-200' },
  recurrence: { icon: RefreshCw, badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  verification: { icon: Camera, badgeClass: 'bg-teal-50 text-teal-700 border-teal-200' },
  escalation: { icon: ShieldAlert, badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = usePortal();
  const { user } = useAuth();
  const { t, translatePriority, localizeNotification } = useLanguage();
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState<'all' | NotificationType>('all');

  const typeLabels: Record<NotificationType, string> = {
    assignment: t.statAssigned,
    critical: translatePriority('High'),
    overdue: t.statOverdue,
    recurrence: t.statRecurring,
    verification: t.navEvidence,
    escalation: t.escalated,
  };

  const roleScoped = useMemo(
    () =>
      notifications
        .filter((n) => !user || n.targetRoles.includes(user.role))
        .map(localizeNotification),
    [notifications, user, localizeNotification]
  );

  const visible = useMemo(
    () => (filterType === 'all' ? roleScoped : roleScoped.filter((n) => n.type === filterType)),
    [roleScoped, filterType]
  );

  const unreadCount = roleScoped.filter((n) => !n.read).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Bell className="h-5 w-5 text-[#0f2942]" />
            {t.notificationsHeading} ({unreadCount})
          </h2>
          <p className="text-xs text-slate-500">{t.notificationsSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0f2942] hover:bg-slate-100 disabled:opacity-50"
        >
          <CheckCheck className="h-4 w-4" />
          {t.markAllRead}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFilterType('all')}
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            filterType === 'all'
              ? 'bg-[#0f2942] text-white'
              : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          {t.all} ({roleScoped.length})
        </button>
        {(Object.keys(TYPE_META) as NotificationType[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilterType(key)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              filterType === key
                ? 'bg-[#0f2942] text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {typeLabels[key]}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((notif) => {
          const meta = TYPE_META[notif.type];
          const Icon = meta.icon;
          return (
            <div
              key={notif.id}
              className={`flex flex-wrap items-start justify-between gap-4 rounded-xl border p-4 shadow-xs transition ${
                notif.read ? 'border-slate-200 bg-white' : 'border-blue-200 bg-blue-50/40'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className={`rounded-lg border p-2 ${meta.badgeClass}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                    >
                      {typeLabels[notif.type]}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatDateTime(notif.timestamp)}
                    </span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-slate-900">{notif.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">{notif.message}</p>

                  <div className="mt-2 flex flex-wrap gap-3 text-xs">
                    {notif.relatedComplaintId && (
                      <button
                        type="button"
                        onClick={() => navigate(`/complaints/${notif.relatedComplaintId}`)}
                        className="font-semibold text-blue-700 hover:underline"
                      >
                        {notif.relatedComplaintId} →
                      </button>
                    )}
                    {notif.relatedCivicIssueId && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/recurring-issues/${notif.relatedCivicIssueId}`)
                        }
                        className="font-semibold text-amber-700 hover:underline"
                      >
                        {notif.relatedCivicIssueId} →
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {!notif.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(notif.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Check className="h-3.5 w-3.5 text-teal-600" />
                  {t.markRead}
                </button>
              )}
            </div>
          );
        })}

        {visible.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
            {t.noNotificationsCat}
          </div>
        )}
      </div>
    </div>
  );
};
