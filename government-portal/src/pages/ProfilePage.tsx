import React, { useEffect, useState } from 'react';
import { Camera, CheckCircle2, Lock, Pencil, Shield, Trash2, Upload, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePortal } from '../context/PortalContext';
import { useLanguage } from '../context/LanguageContext';
import { API_BASE_URL } from '../services/apiClient';

export const ProfilePage: React.FC = () => {
  const { user, authMode, updateUserProfile } = useAuth();
  const { isDemoMode } = usePortal();
  const { t } = useLanguage();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [badgeNumber, setBadgeNumber] = useState(user?.badgeNumber || '');
  const [designation, setDesignation] = useState(user?.designation || '');
  const [jurisdiction, setJurisdiction] = useState(user?.jurisdiction || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setBadgeNumber(user.badgeNumber);
      setDesignation(user.designation);
      setJurisdiction(user.jurisdiction);
      setPhone(user.phone);
    }
  }, [user]);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateUserProfile({ avatarUrl: reader.result });
        setSavedMsg(`${t.changePhoto} — ${t.save}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    updateUserProfile({ avatarUrl: undefined });
    setSavedMsg(t.removePhoto);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedMsg(null);

    if (!name.trim()) {
      setErrorMsg(`${t.fullNameLabel} is required.`);
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg(t.emailError);
      return;
    }
    if (!badgeNumber.trim()) {
      setErrorMsg(`${t.badgeLabel} is required.`);
      return;
    }

    updateUserProfile({
      name: name.trim(),
      email: email.trim(),
      badgeNumber: badgeNumber.trim(),
      designation: designation.trim() || user.designation,
      jurisdiction: jurisdiction.trim() || user.jurisdiction,
      phone: phone.trim(),
    });
    setIsEditing(false);
    setSavedMsg(t.profileUpdatedMsg);
  };

  const handleCancelEdit = () => {
    setName(user.name);
    setEmail(user.email);
    setBadgeNumber(user.badgeNumber);
    setDesignation(user.designation);
    setJurisdiction(user.jurisdiction);
    setPhone(user.phone);
    setErrorMsg(null);
    setIsEditing(false);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="rounded-2xl border border-[#E2D9C5] bg-white/95 p-5 sm:p-6 shadow-sm lg:col-span-7 space-y-5">
        {/* Avatar & Photo Controls */}
        <div className="flex flex-col gap-4 border-b border-[#EFE9D9] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#101E32]/20 bg-[#101E32] text-white flex items-center justify-center">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={`${user.name} profile`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-lg font-bold tracking-wide">
                  {initials || <UserCircle className="h-8 w-8" />}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#101E32] break-words">{user.name}</h2>
              <p className="text-xs text-slate-600 break-words">{user.designation}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DFD7C4] bg-[#FAF7F0] px-3 py-1.5 text-xs font-semibold text-[#101E32] hover:bg-[#F5F1E8]">
              {user.avatarUrl ? <Camera className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
              <span>{user.avatarUrl ? t.changePhoto : t.addProfilePicture}</span>
              <input
                type="file"
                accept="image/*"
                aria-label="Add Profile Picture"
                className="sr-only"
                onChange={handlePhotoUpload}
              />
            </label>

            {user.avatarUrl && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="inline-flex items-center gap-1 rounded-xl border border-[#F4C4C4] bg-[#FDECEC] px-2.5 py-1.5 text-xs font-semibold text-[#D74747] hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.removePhoto}
              </button>
            )}
          </div>
        </div>

        {errorMsg && (
          <div role="alert" className="rounded-xl border border-[#F4C4C4] bg-[#FDECEC] px-3.5 py-2.5 text-xs font-medium text-[#B83232]">
            {errorMsg}
          </div>
        )}

        {savedMsg && (
          <div role="status" className="rounded-xl border border-[#B7DBC9] bg-[#E7F2EC] px-3.5 py-2.5 text-xs font-medium text-[#256953]">
            {savedMsg}
          </div>
        )}

        {/* View Mode vs Edit Mode */}
        {!isEditing ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.tabProfile}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSavedMsg(null);
                  setIsEditing(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#101E32] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1B2F4D]"
              >
                <Pencil className="h-3.5 w-3.5" />
                {t.editProfileBtn}
              </button>
            </div>

            <dl className="grid grid-cols-1 gap-4 rounded-xl border border-[#EAE2CE] bg-[#FAF7F0] p-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">{t.fullNameLabel}</dt>
                <dd className="mt-0.5 font-semibold text-[#101E32]">{user.name}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t.roleLabel}</dt>
                <dd className="mt-0.5 font-semibold text-[#101E32]">{t.officerChip}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t.badgeLabel}</dt>
                <dd className="mt-0.5 font-mono-code font-semibold text-[#101E32]">
                  {user.badgeNumber}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">{t.emailLabel}</dt>
                <dd className="mt-0.5 font-semibold text-[#101E32] break-all">{user.email}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t.designationLabel}</dt>
                <dd className="mt-0.5 font-semibold text-[#101E32]">{user.designation}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t.jurisdictionLabel}</dt>
                <dd className="mt-0.5 font-semibold text-[#101E32]">{user.jurisdiction}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t.contactPhoneLabel}</dt>
                <dd className="mt-0.5 font-semibold text-[#101E32]">{user.phone}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="block font-semibold text-[#101E32]">
                  {t.fullNameLabel}
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DFD7C4] bg-[#FAF7F0] px-3 py-2 text-sm text-[#101E32] focus:border-[#101E32] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="profile-badge" className="block font-semibold text-[#101E32]">
                  {t.badgeLabel}
                </label>
                <input
                  id="profile-badge"
                  type="text"
                  value={badgeNumber}
                  onChange={(e) => setBadgeNumber(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DFD7C4] bg-[#FAF7F0] px-3 py-2 text-sm font-mono-code text-[#101E32] focus:border-[#101E32] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="profile-email" className="block font-semibold text-[#101E32]">
                  {t.emailLabel}
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DFD7C4] bg-[#FAF7F0] px-3 py-2 text-sm text-[#101E32] focus:border-[#101E32] focus:bg-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="profile-phone" className="block font-semibold text-[#101E32]">
                  {t.contactPhoneLabel}
                </label>
                <input
                  id="profile-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DFD7C4] bg-[#FAF7F0] px-3 py-2 text-sm text-[#101E32] focus:border-[#101E32] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="profile-designation" className="block font-semibold text-[#101E32]">
                  {t.designationLabel}
                </label>
                <input
                  id="profile-designation"
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DFD7C4] bg-[#FAF7F0] px-3 py-2 text-sm text-[#101E32] focus:border-[#101E32] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="profile-jurisdiction" className="block font-semibold text-[#101E32]">
                  {t.jurisdictionLabel}
                </label>
                <input
                  id="profile-jurisdiction"
                  type="text"
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DFD7C4] bg-[#FAF7F0] px-3 py-2 text-sm text-[#101E32] focus:border-[#101E32] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#32866B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#276D56]"
              >
                <CheckCircle2 className="h-4 w-4" />
                {t.saveProfileBtn}
              </button>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="rounded-xl border border-[#DFD7C4] bg-white px-4 py-2.5 text-xs font-semibold text-[#101E32] hover:bg-[#FAF7F0]"
              >
                {t.cancel}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="rounded-2xl border border-[#E2D9C5] bg-white/95 p-5 sm:p-6 shadow-sm lg:col-span-5 space-y-4 text-xs">
        <h3 className="flex items-center gap-2 text-sm font-bold text-[#101E32]">
          <Shield className="h-4 w-4 text-[#32866B]" />
          {t.officerCapabilitiesTitle}
        </h3>

        <div className="rounded-xl border border-[#EAE2CE] bg-[#FAF7F0] p-4 space-y-1.5">
          <ul className="list-disc pl-4 space-y-1 text-slate-700">
            <li>{t.navComplaints} / {t.navAssigned}</li>
            <li>{t.navEvidence}</li>
            <li>{t.navRecurring} ({t.completedLabel})</li>
            <li>{t.navOverdue}, {t.navReports}, {t.tabAnalytics}</li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#B7DBC9] bg-[#E7F2EC]/70 p-4 space-y-1.5">
          <p className="flex items-center gap-1.5 font-semibold text-[#101E32]">
            <Lock className="h-3.5 w-3.5 text-[#32866B]" />
            {t.centralBackendTitle}
          </p>
          <p className="text-slate-700 break-all">
            API:{' '}
            <code className="font-mono-code rounded bg-white px-1.5 py-0.5 text-[11px]">
              {API_BASE_URL}
            </code>
          </p>
          <p className="text-slate-700">
            <strong>{authMode === 'backend' ? 'Live JWT' : 'Demo Session'}</strong> •{' '}
            <strong>{isDemoMode ? t.demoModeBadge : t.liveApiBadge}</strong>
          </p>
        </div>
      </div>
    </div>
  );
};
