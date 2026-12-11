import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { DemoBanner } from '../common/DemoBanner';
import { usePortal } from '../../context/PortalContext';
import { useLanguage } from '../../context/LanguageContext';

export const PortalLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { error } = usePortal();
  const { t } = useLanguage();

  const routeTitles: Record<string, string> = {
    '/dashboard': t.navDashboard,
    '/complaints': t.navComplaints,
    '/assigned-complaints': t.navAssigned,
    '/resolution-evidence': t.navEvidence,
    '/overdue-complaints': t.navOverdue,
    '/recurring-issues': t.navRecurring,
    '/reports': t.navReports,
    '/notifications': t.notificationsTitle,
    '/settings': t.navSettings,
  };

  const matchedKey = Object.keys(routeTitles).find((key) =>
    location.pathname.startsWith(key)
  );
  const pageTitle = matchedKey
    ? routeTitles[matchedKey]
    : location.pathname.includes('/complaints/')
    ? t.complaintDetailsTitle
    : location.pathname.includes('/recurring-issues/')
    ? t.recurringDetailTitle
    : t.portalSubtitle;

  return (
    <div className="flex min-h-screen overflow-x-hidden gov-command-bg">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenuClick={() => setSidebarOpen(true)} title={pageTitle} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-3 sm:p-5 lg:p-6">
          <DemoBanner />
          {error && (
            <div className="mb-4 rounded-xl border border-[#F4C4C4] bg-[#FDECEC] px-4 py-3 text-sm text-[#B83232]">
              {error}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};
