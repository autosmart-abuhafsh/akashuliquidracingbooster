import { useState } from 'react';
import { Check, CheckCircle2, Copy } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import {
  buildAgentRegistrationMessage,
  buildWhatsAppUrl,
  validateAgentForm,
  type AgentFormData,
  type AgentFormErrors,
} from '../utils/akashu';
import { Reveal } from './Reveal';
import { WhatsAppIcon } from './WhatsAppIcon';

const INITIAL_FORM: AgentFormData = {
  fullName: '',
  whatsapp: '',
  city: '',
  province: '',
  occupation: '',
  notes: '',
};

export function AgencySection() {
  const { siteConfig, submitAgentRegistration, t } = useAppContext();
  const [formData, setFormData] = useState<AgentFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<AgentFormErrors>({});
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [syncNote, setSyncNote] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const askPartnershipUrl = buildWhatsAppUrl(
    `Halo Admin AKASHU (${siteConfig.ownerName}), saya ingin menanyakan informasi peluang kemitraan dan keagenan AKASHU Liquid Racing Booster.`,
    siteConfig.whatsappNumber,
  );

  const handleChange = (field: keyof AgentFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field !== 'notes' && errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateAgentForm(formData);
    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const record = await submitAgentRegistration({
        fullName: formData.fullName,
        whatsapp: formData.whatsapp,
        city: formData.city,
        province: formData.province,
        occupation: formData.occupation,
        notes: formData.notes,
      });

      const message = buildAgentRegistrationMessage(
        formData,
        siteConfig.ownerName,
        record.id,
      );
      setSubmittedMessage(message);
      setSyncNote(
        record.sheetSyncStatus === 'synced'
          ? t.agency.syncSent
          : record.sheetSyncNote || t.agency.syncQueued,
      );
      setCopied(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!submittedMessage) return;
    try {
      await navigator.clipboard.writeText(submittedMessage);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const generatedWaUrl = submittedMessage
    ? buildWhatsAppUrl(submittedMessage, siteConfig.whatsappNumber)
    : '#';

  return (
    <section
      id="keagenan"
      className="scroll-mt-20 overflow-x-clip border-t border-slate-200 bg-white py-16 lg:py-24 dark:border-slate-800 dark:bg-[#091224]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left: Partnership Proposition */}
          <Reveal variant="left" className="min-w-0 lg:col-span-5">
            <p className="text-sm font-semibold text-[#D9272E] dark:text-[#F87171]">
              {t.agency.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102A56] sm:text-4xl dark:text-white">
              {t.agency.title}
            </h2>
            <p className="mt-3 font-display text-lg font-bold text-[#1769AA] dark:text-sky-400">
              {t.agency.subTitle}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {t.agency.description}
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-200">
              {t.agency.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#1769AA] dark:text-sky-400"
                    aria-hidden="true"
                  />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#daftar-agen"
                className="inline-flex items-center justify-center rounded-lg bg-[#102A56] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1769AA] dark:bg-[#1769AA] dark:hover:bg-sky-600"
              >
                {t.agency.ctaRegister}
              </a>
              <a
                href={askPartnershipUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#102A56] transition-colors hover:border-[#102A56] dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#D9272E] dark:text-[#F87171]" />
                <span>{t.agency.ctaAsk}</span>
              </a>
            </div>
          </Reveal>

          {/* Right: Registration Form */}
          <Reveal
            variant="right"
            delay={120}
            className="min-w-0 scroll-mt-24 rounded-2xl border border-slate-200 bg-[#F3F5F8] p-5 sm:p-8 lg:col-span-7 dark:border-slate-700/80 dark:bg-[#0F1E3A]"
          >
            <div id="daftar-agen" className="scroll-mt-24">
            <h3 className="font-display text-2xl font-bold text-[#102A56] dark:text-white">
              {t.agency.formTitle}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {t.agency.formDesc}{' '}
              <strong className="text-[#102A56] dark:text-white">
                {siteConfig.ownerName} ({siteConfig.whatsappDisplay})
              </strong>
              .
            </p>

            {submittedMessage ? (
              <div
                data-testid="agent-form-success"
                className="mt-6 space-y-4 rounded-xl border border-emerald-200 bg-white p-6 dark:border-emerald-800/60 dark:bg-slate-900"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-lg font-bold text-[#102A56] dark:text-white">
                      {t.agency.successTitle}
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {t.agency.successDesc}
                    </p>
                    {syncNote && (
                      <p className="mt-1.5 text-xs font-medium text-[#1769AA] dark:text-sky-400">
                        {syncNote}
                      </p>
                    )}
                  </div>
                </div>

                <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-[#F3F5F8] p-4 font-sans text-xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {submittedMessage}
                </pre>

                <div className="flex flex-wrap gap-3">
                  <a
                    data-testid="agent-wa-send-link"
                    href={generatedWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D9272E] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#B61C22]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>{t.agency.sendWaBtn}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-[#102A56] hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        <span>{t.agency.copiedBtn}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>{t.agency.copyBtn}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubmittedMessage(null)}
                    className="px-3 py-3 text-sm font-semibold text-slate-600 hover:text-[#102A56] dark:text-slate-300 dark:hover:text-white"
                  >
                    {t.agency.editBtn}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="agent-fullname"
                      className="block text-sm font-semibold text-[#102A56] dark:text-slate-200"
                    >
                      {t.agency.nameLabel} <span className="text-[#D9272E]">*</span>
                    </label>
                    <input
                      id="agent-fullname"
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                      placeholder="Contoh: Ahmad Fauzi"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs font-medium text-[#D9272E] dark:text-[#F87171]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="agent-whatsapp"
                      className="block text-sm font-semibold text-[#102A56] dark:text-slate-200"
                    >
                      {t.agency.waLabel} <span className="text-[#D9272E]">*</span>
                    </label>
                    <input
                      id="agent-whatsapp"
                      type="tel"
                      value={formData.whatsapp}
                      onChange={(e) => handleChange('whatsapp', e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A56] tabular-nums focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                    {errors.whatsapp && (
                      <p className="mt-1 text-xs font-medium text-[#D9272E] dark:text-[#F87171]">
                        {errors.whatsapp}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="agent-city"
                      className="block text-sm font-semibold text-[#102A56] dark:text-slate-200"
                    >
                      {t.agency.cityLabel} <span className="text-[#D9272E]">*</span>
                    </label>
                    <input
                      id="agent-city"
                      type="text"
                      value={formData.city}
                      onChange={(e) => handleChange('city', e.target.value)}
                      placeholder="Contoh: Bandung"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                    {errors.city && (
                      <p className="mt-1 text-xs font-medium text-[#D9272E] dark:text-[#F87171]">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="agent-province"
                      className="block text-sm font-semibold text-[#102A56] dark:text-slate-200"
                    >
                      {t.agency.provinceLabel} <span className="text-[#D9272E]">*</span>
                    </label>
                    <input
                      id="agent-province"
                      type="text"
                      value={formData.province}
                      onChange={(e) => handleChange('province', e.target.value)}
                      placeholder="Contoh: Jawa Barat"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                    {errors.province && (
                      <p className="mt-1 text-xs font-medium text-[#D9272E] dark:text-[#F87171]">
                        {errors.province}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="agent-occupation"
                    className="block text-sm font-semibold text-[#102A56] dark:text-slate-200"
                  >
                    {t.agency.jobLabel} <span className="text-[#D9272E]">*</span>
                  </label>
                  <input
                    id="agent-occupation"
                    type="text"
                    value={formData.occupation}
                    onChange={(e) => handleChange('occupation', e.target.value)}
                    placeholder="Contoh: Pemilik bengkel, toko sparepart, reseller"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                  {errors.occupation && (
                    <p className="mt-1 text-xs font-medium text-[#D9272E] dark:text-[#F87171]">
                      {errors.occupation}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="agent-notes"
                    className="block text-sm font-semibold text-[#102A56] dark:text-slate-200"
                  >
                    {t.agency.notesLabel}
                  </label>
                  <textarea
                    id="agent-notes"
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    placeholder="Tuliskan pertanyaan seputar produk atau rencana pemasaran Anda"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D9272E] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#B61C22] disabled:opacity-60"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>{submitting ? '...' : t.agency.submitBtn}</span>
                  </button>
                  <a
                    href={askPartnershipUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 text-sm font-semibold text-[#1769AA] hover:underline dark:text-sky-400"
                  >
                    {t.agency.directAdmin}
                  </a>
                </div>
              </form>
            )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
