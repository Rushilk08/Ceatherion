import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { BarChart3, Check, Globe, Settings, UserCircle } from 'lucide-react';
import { ProfilePage } from './ProfilePage';
import { AnalyticsPage } from './AnalyticsPage';
import { LANGUAGE_OPTIONS, useLanguage } from '../context/LanguageContext';

type SettingsTab = 'profile' | 'analytics' | 'language';

export const SettingsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language, setLanguage, t } = useLanguage();

  const tabParam = searchParams.get('tab') as SettingsTab | null;
  const activeTab: SettingsTab =
    tabParam === 'analytics' || tabParam === 'language' ? tabParam : 'profile';

  const setTab = (tab: SettingsTab) => {
    setSearchParams({ tab });
  };

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'profile', label: t.tabProfile, icon: UserCircle },
    { id: 'analytics', label: t.tabAnalytics, icon: BarChart3 },
    { id: 'language', label: t.tabLanguage, icon: Globe },
  ];

  return (
    <div className="space-y-6">
      {/* Settings Header & Tabs */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Settings className="h-5 w-5 text-[#0f2942]" />
              {t.settingsTitle}
            </h2>
            <p className="text-xs text-slate-500">{t.settingsSubtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Settings sections">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-[#0f2942] text-white shadow-xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && <ProfilePage />}

      {activeTab === 'analytics' && <AnalyticsPage />}

      {activeTab === 'language' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Globe className="h-5 w-5 text-[#0f2942]" />
              {t.languageTitle}
            </h3>
            <p className="mt-1 text-xs text-slate-500">{t.languageSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {LANGUAGE_OPTIONS.map((opt) => {
              const selected = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
                    selected
                      ? 'border-[#0f2942] bg-blue-50/70 ring-2 ring-[#0f2942]/15'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{opt.nativeLabel}</p>
                    <p className="text-xs text-slate-500">{opt.label}</p>
                  </div>
                  {selected && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0f2942] text-white">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
