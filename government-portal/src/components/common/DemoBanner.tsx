import React from 'react';
import { Info, Server } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { useLanguage } from '../../context/LanguageContext';

export const DemoBanner: React.FC = () => {
  const { isDemoMode } = usePortal();
  const { t } = useLanguage();

  if (!isDemoMode) {
    return (
      <div className="no-print mb-5 flex items-center gap-2.5 rounded-xl border border-[#B7DBC9] bg-[#E7F2EC]/95 px-4 py-2.5 text-xs text-[#1E5643] shadow-xs">
        <Server className="h-4 w-4 shrink-0 text-[#32866B]" aria-hidden="true" />
        <span>
          <strong>{t.liveBannerTitle}</strong> {t.liveBannerText}
        </span>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="no-print mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DED5C1] bg-white/95 px-4 py-2.5 text-xs text-[#101E32] shadow-xs"
    >
      <div className="flex items-center gap-2">
        <Info className="h-4 w-4 shrink-0 text-[#32866B]" aria-hidden="true" />
        <span>
          <strong>{t.demoBannerTitle}</strong> {t.demoBannerText}
        </span>
      </div>
      <span className="rounded-md bg-[#101E32] px-2.5 py-1 text-[11px] font-semibold text-[#F5F1E8]">
        {t.demoBannerTag}
      </span>
    </div>
  );
};
