import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Globe, Landmark, Lock, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGE_OPTIONS, useLanguage } from '../context/LanguageContext';
import { MOCK_USERS } from '../data/mockMysuruData';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState(MOCK_USERS[0].email);
  const [password, setPassword] = useState('demo-officer-2026');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes('@')) {
      setError(t.emailError);
      return;
    }
    if (!password.trim() || password.trim().length < 4) {
      setError(t.passwordError);
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        axios.isAxiosError(err) && err.response?.status === 500
          ? 'The sign-in service encountered a server error. Check the backend logs and verify DATABASE_URL in backend/.env.'
          : err instanceof Error
            ? err.message
            : 'Authentication failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center gov-login-bg px-4 py-8">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[#DFD7C4]/30 bg-[#F5F1E8] shadow-2xl md:grid-cols-5">
        {/* Left Brand Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-b from-[#0B1728] to-[#101E32] p-6 sm:p-8 text-white md:col-span-2">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-500/20 text-teal-300 border border-teal-400/30">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">{t.appName}</h1>
                <p className="text-xs text-blue-200/80">{t.portalSubtitle}</p>
              </div>
            </div>

            <h2 className="mt-8 text-xl font-semibold leading-snug">
              {t.loginHeroTitle}
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              {t.loginHeroBody}
            </p>
          </div>

          <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs text-slate-300">
            <div className="flex items-center gap-2 font-semibold text-teal-300">
              <ShieldCheck className="h-4 w-4" />
              {t.officerBadgeTag}
            </div>
            <p className="mt-1.5 leading-relaxed text-[11px] text-slate-300/90">
              {t.officerBadgeDesc}
            </p>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="p-6 sm:p-8 md:col-span-3">
          {/* Language Switcher */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#0f2942] border border-blue-200">
              <UserCheck className="h-3.5 w-3.5 text-teal-700" />
              {t.officerChip}
            </span>

            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
              <Globe className="ml-1.5 h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                    language === opt.code
                      ? 'bg-[#0f2942] text-white'
                      : 'text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              ))}
            </div>
          </div>

          <h2 className="text-xl font-bold text-slate-900">{t.signInTitle}</h2>
          <p className="mt-1 text-sm text-slate-500">{t.signInSubtitle}</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
                {t.officialEmail}
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0f2942] focus:outline-none focus:ring-2 focus:ring-[#0f2942]/15"
                  placeholder="officer@mysuru.gov.in"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                {t.passwordLabel}
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0f2942] focus:outline-none focus:ring-2 focus:ring-[#0f2942]/15"
                  placeholder="Enter password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#0f2942] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a3f63] disabled:opacity-60"
            >
              {submitting ? t.signingIn : t.signInButton}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
