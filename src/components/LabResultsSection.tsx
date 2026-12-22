import { ArrowDownRight, ArrowUpRight, FileText } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { DIESEL_LAB_RESULTS, LAB_INSTITUTIONS } from '../data/products';
import { buildWhatsAppUrl } from '../utils/akashu';
import { Reveal } from './Reveal';
import { WhatsAppIcon } from './WhatsAppIcon';

export function LabResultsSection() {
  const { siteConfig, t } = useAppContext();

  const askDocUrl = buildWhatsAppUrl(
    `Halo Admin AKASHU (${siteConfig.ownerName}), saya ingin menanyakan salinan dokumen hasil uji laboratorium AKASHU (${siteConfig.lemigasCode}).`,
    siteConfig.whatsappNumber,
  );

  return (
    <section
      id="pengujian"
      className="scroll-mt-20 overflow-x-clip bg-[#102A56] py-16 text-white lg:py-24 dark:bg-[#060E1F]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left: Lab References */}
          <Reveal variant="left" className="min-w-0 lg:col-span-5">
            <p className="text-sm font-semibold text-[#F87171]">
              {t.lab.eyebrow}
            </p>
            <h2 className="mt-2 break-words text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {siteConfig.lemigasCode}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-base">
              {t.lab.description}
            </p>

            <div className="mt-6 divide-y divide-white/15 border-y border-white/15">
              {LAB_INSTITUTIONS.map((lab) => (
                <div key={lab.name} className="py-4">
                  <p className="font-display text-lg font-bold text-white">
                    {lab.name}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-300">{lab.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/15 bg-white/5 p-4">
              <FileText
                className="mt-0.5 h-5 w-5 shrink-0 text-sky-300"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-white">
                  {t.lab.docTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {t.lab.docDesc}
                </p>
                <a
                  href={askDocUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-white underline underline-offset-4 hover:text-sky-200"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  <span>{t.lab.docCta}</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* Right: AKASHU Diesel Bio Solar Test Data */}
          <Reveal variant="right" delay={140} className="min-w-0 rounded-2xl border border-white/15 bg-[#0B1D3D] p-6 sm:p-8 lg:col-span-7">
            <p className="text-xs font-semibold text-sky-300">
              {t.lab.chartKicker}
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-bold text-white">
              {t.lab.chartTitle}
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {t.lab.chartDesc}
            </p>

            <div className="mt-8 space-y-6">
              {DIESEL_LAB_RESULTS.map((row) => (
                <div key={row.metric} className="space-y-2">
                  <div className="flex items-end justify-between gap-4">
                    <div className="flex items-center gap-2">
                      {row.direction === 'up' ? (
                        <ArrowUpRight
                          className="h-4 w-4 text-[#F87171]"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArrowDownRight
                          className="h-4 w-4 text-sky-300"
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-display text-lg font-bold text-white">
                        {row.metric}
                      </span>
                    </div>
                    <span
                      className={`font-display text-2xl font-extrabold tabular-nums sm:text-3xl ${
                        row.direction === 'up' ? 'text-white' : 'text-sky-300'
                      }`}
                    >
                      {row.value}
                    </span>
                  </div>

                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${
                        row.direction === 'up' ? 'bg-[#D9272E]' : 'bg-[#38BDF8]'
                      }`}
                      style={{ width: `${row.barWidthPct}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-300">{row.note}</p>
                </div>
              ))}
            </div>

            <p className="mt-8 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-300">
              {t.lab.chartNote}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
