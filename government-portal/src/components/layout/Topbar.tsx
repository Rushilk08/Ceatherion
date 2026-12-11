import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Globe, Menu, RefreshCw, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortal } from '../../context/PortalContext';
import { LANGUAGE_OPTIONS, useLanguage } from '../../context/LanguageContext';
import { LanguageCode } from '../../types';

interface TopbarProps {
  onMenuClick: () => void;
  title?: string;
}

export const Topbar: React.FC<TopbarProps> = ({ onMenuClick, title }) => {
  const { user } = useAuth();
  const { notifications, refreshAll, isLoading, isDemoMode } = usePortal();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="no-print sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-[#DFD7C4] bg-[#F5F1E8]/95 px-3 py-2 backdrop-blur-md sm:px-5 lg:px-6">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl border border-[#DFD7C4] bg-white p-2 text-[#101E32] hover:bg-[#FAF7F0] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base font-bold text-[#101E32] sm:text-lg leading-snug break-words">
            {title || t.appName}
          </h1>
          <p className="hidden text-xs text-slate-600 sm:block leading-snug break-words">
            {t.topbarSubtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Language Selector (English, Hindi, Kannada) */}
        <div className="flex items-center gap-1.5 rounded-xl border border-[#DFD7C4] bg-white px-2.5 py-1.5 shadow-2xs">
          <Globe className="h-3.5 w-3.5 text-[#32866B] shrink-0" aria-hidden="true" />
          <select
            aria-label="Select portal language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="bg-transparent text-xs font-semibold text-[#101E32] focus:outline-none cursor-pointer"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeLabel}
              </option>
            ))}
          </select>
        </div>

        <span
          className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
            isDemoMode
              ? 'border-[#DFD7C4] bg-white text-[#101E32]'
              : 'border-[#B7DBC9] bg-[#E7F2EC] text-[#256953]'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${isDemoMode ? 'bg-[#E9A02B]' : 'bg-[#32866B]'}`}
          />
          {isDemoMode ? t.demoModeBadge : t.liveApiBadge}
        </span>

        <button
          type="button"
          onClick={() => refreshAll()}
          disabled={isLoading}
          title="Sync portal data"
          className="rounded-xl border border-[#DFD7C4] bg-white p-2 text-[#101E32] hover:bg-[#FAF7F0] disabled:opacity-50"
          aria-label="Refresh portal data"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => navigate('/notifications')}
          className="relative rounded-xl border border-[#DFD7C4] bg-white p-2 text-[#101E32] hover:bg-[#FAF7F0]"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D74747] px-1 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>

        {user && (
          <button
            type="button"
            onClick={() => navigate('/settings?tab=profile')}
            className="hidden md:flex items-center gap-2 rounded-xl border border-[#DFD7C4] bg-white px-3 py-1.5 text-left hover:bg-[#FAF7F0] transition"
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-7 w-7 rounded-full object-cover border border-[#32866B]/40"
              />
            ) : (
              <Shield className="h-4 w-4 text-[#101E32]" />
            )}
            <div className="leading-tight">
              <p className="text-xs font-semibold text-[#101E32]">{user.name}</p>
              <p className="text-[11px] text-slate-600">{t.officerChip}</p>
            </div>
          </button>
        )}
      </div>
    </header>
  );
};
