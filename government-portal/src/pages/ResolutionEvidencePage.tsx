import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Camera, CheckCircle2, FileText, Upload } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { DEMO_PHOTOS } from '../data/mockMysuruData';
import { formatShortDate } from '../utils/complaintUtils';

export const ResolutionEvidencePage: React.FC = () => {
  const { complaints, submitEvidence } = usePortal();
  const { user } = useAuth();
  const { t, translateStatus, localizeComplaint } = useLanguage();
  const [searchParams] = useSearchParams();

  const initialComplaintId =
    searchParams.get('complaintId') ||
    complaints.find((c) => c.status !== 'Resolved')?.id ||
    complaints[0]?.id ||
    '';

  const [selectedId, setSelectedId] = useState<string>(initialComplaintId);
  const rawSelected = complaints.find((c) => c.id === selectedId);
  const selectedComplaint = rawSelected ? localizeComplaint(rawSelected) : undefined;

  const [beforeImage, setBeforeImage] = useState<string>(
    selectedComplaint?.citizenPhotos[0] || DEMO_PHOTOS.potholeBefore
  );
  const [afterImage, setAfterImage] = useState<string>(
    selectedComplaint?.evidence?.afterImageUrl || ''
  );
  const [description, setDescription] = useState<string>(
    selectedComplaint?.evidence?.resolutionDescription || ''
  );
  const [completionDate, setCompletionDate] = useState<string>(
    selectedComplaint?.evidence?.completionDate || new Date().toISOString().split('T')[0]
  );

  React.useEffect(() => {
    if (!selectedId && complaints.length > 0) {
      const nextId =
        searchParams.get('complaintId') ||
        complaints.find((c) => c.status !== 'Resolved')?.id ||
        complaints[0].id;
      const comp = complaints.find((c) => c.id === nextId);
      setSelectedId(nextId);
      if (comp) {
        setBeforeImage(
          comp.citizenPhotos[0] || comp.evidence?.beforeImageUrl || DEMO_PHOTOS.potholeBefore
        );
        setAfterImage(comp.evidence?.afterImageUrl || '');
        setDescription(comp.evidence?.resolutionDescription || '');
        setCompletionDate(
          comp.evidence?.completionDate || new Date().toISOString().split('T')[0]
        );
      }
    }
  }, [complaints, selectedId, searchParams]);

  // Keep Before Repair Photo synced with the citizen's uploaded photo when complaint data loads
  React.useEffect(() => {
    if (!rawSelected) return;
    const citizenPhoto = rawSelected.citizenPhotos[0];
    if (citizenPhoto) {
      setBeforeImage(citizenPhoto);
    } else if (rawSelected.evidence?.beforeImageUrl) {
      setBeforeImage(rawSelected.evidence.beforeImageUrl);
    }
  }, [rawSelected?.id, rawSelected?.citizenPhotos?.[0]]);

  const [supportingDocName, setSupportingDocName] = useState<string>(
    selectedComplaint?.evidence?.supportingDocName || ''
  );
  const [requiresCitizenConfirmation, setRequiresCitizenConfirmation] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSelectComplaint = (id: string) => {
    setSelectedId(id);
    const comp = complaints.find((c) => c.id === id);
    if (comp) {
      setBeforeImage(
        comp.citizenPhotos[0] || comp.evidence?.beforeImageUrl || DEMO_PHOTOS.potholeBefore
      );
      setAfterImage(comp.evidence?.afterImageUrl || '');
      setDescription(comp.evidence?.resolutionDescription || '');
      setCompletionDate(
        comp.evidence?.completionDate || new Date().toISOString().split('T')[0]
      );
      setSupportingDocName(comp.evidence?.supportingDocName || '');
    }
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleImageFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!selectedComplaint) return;
    if (!beforeImage || !afterImage) {
      setErrorMsg(`${t.beforeRepairPhoto} & ${t.afterRepairPhoto}`);
      return;
    }
    if (!description.trim() || description.trim().length < 10) {
      setErrorMsg(t.resolutionDescPlaceholder);
      return;
    }
    if (!completionDate) return;

    setSubmitting(true);
    await submitEvidence(
      selectedComplaint.id,
      {
        complaintId: selectedComplaint.id,
        beforeImageUrl: beforeImage,
        afterImageUrl: afterImage,
        resolutionDescription: description.trim(),
        completionDate,
        supportingDocName: supportingDocName || undefined,
        submittedBy: user?.name || 'Government Officer',
        requiresCitizenConfirmation,
      },
      user?.name || 'Government Officer'
    );
    setSubmitting(false);
    setSuccessMsg(
      requiresCitizenConfirmation
        ? `${selectedComplaint.id} -> ${translateStatus('Pending Verification')}`
        : `${selectedComplaint.id} -> ${translateStatus('Resolved')}`
    );
  };

  const submittedEvidenceList = useMemo(
    () => complaints.filter((c) => Boolean(c.evidence)),
    [complaints]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs text-teal-900">
        <strong>{t.evidencePolicyTitle}</strong> {t.evidencePolicyBody}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmitEvidence}
          className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-5 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Camera className="h-4 w-4 text-[#0f2942]" />
                {t.submitEvidenceTitle}
              </h2>
              <p className="text-xs text-slate-500">{t.submitEvidenceSubtitle}</p>
            </div>
            {selectedComplaint && <StatusBadge status={selectedComplaint.status} />}
          </div>

          {errorMsg && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div role="status" className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800">
              {successMsg}
            </div>
          )}

          <div>
            <label htmlFor="evidence-complaint" className="block text-xs font-semibold text-slate-700">
              {t.selectComplaintLabel}
            </label>
            <select
              id="evidence-complaint"
              value={selectedId}
              onChange={(e) => handleSelectComplaint(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {complaints.map(localizeComplaint).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.title} [{translateStatus(c.status)}]
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">{t.beforeRepairPhoto}</span>
                <span className="text-[11px] text-slate-500">{t.citizenInitial}</span>
              </div>
              {beforeImage ? (
                <img
                  src={beforeImage}
                  alt="Before repair"
                  className="h-36 w-full rounded-md border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-36 items-center justify-center rounded-md border border-dashed border-slate-300 text-xs text-slate-400">
                  {t.beforeLabel}
                </div>
              )}
              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" />
                {t.uploadBeforePhoto}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleImageFileChange(e, setBeforeImage)}
                />
              </label>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">{t.afterRepairPhoto}</span>
                <button
                  type="button"
                  onClick={() => setAfterImage(DEMO_PHOTOS.potholeAfter)}
                  className="text-[11px] font-semibold text-blue-700 hover:underline"
                >
                  {t.useDemoPhoto}
                </button>
              </div>
              {afterImage ? (
                <img
                  src={afterImage}
                  alt="After repair"
                  className="h-36 w-full rounded-md border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-36 items-center justify-center rounded-md border border-dashed border-slate-300 text-xs text-slate-400">
                  {t.afterLabel}
                </div>
              )}
              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" />
                {t.uploadAfterPhoto}
                <input
                  type="file"
                  accept="image/*"
                  aria-label="Upload After Photo"
                  className="sr-only"
                  onChange={(e) => handleImageFileChange(e, setAfterImage)}
                />
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="resolution-description" className="block text-xs font-semibold text-slate-700">
              {t.resolutionDescription}
            </label>
            <textarea
              id="resolution-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.resolutionDescPlaceholder}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="completion-date" className="block text-xs font-semibold text-slate-700">
                {t.completionDate}
              </label>
              <input
                id="completion-date"
                type="date"
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="supporting-doc" className="block text-xs font-semibold text-slate-700">
                {t.supportingDocument}
              </label>
              <div className="mt-1 flex items-center gap-2">
                <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">
                  <FileText className="h-4 w-4 text-slate-400" />
                  <span className="truncate">{supportingDocName || t.attachWorkOrder}</span>
                  <input
                    id="supporting-doc"
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.png"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setSupportingDocName(f.name);
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={requiresCitizenConfirmation}
              onChange={(e) => setRequiresCitizenConfirmation(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0f2942]"
            />
            <span>{t.requireCitizenConfirm}</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            {submitting ? t.submittingEvidence : t.saveEvidenceBtn}
          </button>
        </form>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">{t.evidencePreviewTitle}</h3>
            <p className="text-xs text-slate-500">
              {selectedComplaint ? `${selectedComplaint.id} — ${selectedComplaint.location}` : ''}
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase text-slate-500">
                  {t.beforeLabel}
                </p>
                <img
                  src={beforeImage || DEMO_PHOTOS.potholeBefore}
                  alt="Comparison before"
                  className="h-32 w-full rounded-lg border border-slate-200 object-cover"
                />
              </div>
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase text-teal-700">
                  {t.afterLabel}
                </p>
                <img
                  src={afterImage || DEMO_PHOTOS.potholeAfter}
                  alt="Comparison after"
                  className="h-32 w-full rounded-lg border border-slate-200 object-cover"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              {t.submittedRecordsTitle} ({submittedEvidenceList.length})
            </h3>
            <div className="space-y-3">
              {submittedEvidenceList.map(localizeComplaint).map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelectComplaint(item.id)}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs transition hover:border-blue-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code font-bold text-[#0f2942]">{item.id}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-0.5 text-slate-600 line-clamp-2">
                    {item.evidence?.resolutionDescription}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {formatShortDate(item.evidence?.completionDate || '')} • {item.evidence?.submittedBy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
