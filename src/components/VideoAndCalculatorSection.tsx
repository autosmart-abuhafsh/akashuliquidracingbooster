import { useState } from 'react';
import { Calculator, ExternalLink, Play } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { ProductItem } from '../data/products';
import {
  calculateFuelDosage,
  type CalculatorFuelMode,
} from '../utils/akashu';
import { resolveAssetPath } from '../utils/assets';
import { Reveal } from './Reveal';

interface VideoAndCalculatorSectionProps {
  products: ProductItem[];
  onSelectProduct: (product: ProductItem) => void;
}

export function VideoAndCalculatorSection({
  products,
  onSelectProduct,
}: VideoAndCalculatorSectionProps) {
  const { siteConfig, t } = useAppContext();
  const [embedActive, setEmbedActive] = useState(false);
  const [fuelMode, setFuelMode] = useState<CalculatorFuelMode>('bensin-mobil');
  const [litersInput, setLitersInput] = useState('30');

  const fuelModes: { id: CalculatorFuelMode; label: string; defaultLiters: number }[] = [
    { id: 'bensin-motor', label: t.video.modeMotor, defaultLiters: 4 },
    { id: 'bensin-mobil', label: t.video.modeCar, defaultLiters: 30 },
    { id: 'diesel', label: t.video.modeDiesel, defaultLiters: 40 },
  ];

  const parsedLiters = Number(litersInput);
  const dosage = calculateFuelDosage(
    fuelMode,
    Number.isFinite(parsedLiters) ? parsedLiters : 0,
  );
  const recommendedProduct = products.find(
    (p) => p.id === dosage.recommendedProductId,
  );

  const handleModeChange = (mode: CalculatorFuelMode, defaultLiters: number) => {
    setFuelMode(mode);
    setLitersInput(String(defaultLiters));
  };

  return (
    <section
      id="video"
      className="scroll-mt-20 overflow-x-clip border-t border-slate-200 bg-white py-16 lg:py-24 dark:border-slate-800 dark:bg-[#091224]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="up" className="max-w-2xl">
          <p className="text-sm font-semibold text-[#1769AA] dark:text-sky-400">
            {t.video.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102A56] sm:text-4xl dark:text-white">
            {t.video.title}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            {t.video.subtitle}
          </p>
        </Reveal>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* YouTube Shorts Player */}
          <Reveal variant="scale" delay={80} className="flex min-w-0 flex-col items-center lg:col-span-5">
            <div className="relative aspect-[9/16] w-full max-w-[330px] overflow-hidden rounded-2xl border border-slate-200 bg-[#0B1D3D] shadow-sm dark:border-slate-700">
              {embedActive ? (
                <iframe
                  src={`${siteConfig.youtubeEmbedUrl}?autoplay=1&rel=0`}
                  title="Video tutorial cara pakai AKASHU Liquid Racing Booster"
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEmbedActive(true)}
                  className="group relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#102A56] via-[#0B1D3D] to-[#08152B] p-6 text-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9272E]"
                  aria-label="Putar video tutorial penggunaan AKASHU"
                >
                  <img
                    src={resolveAssetPath('/assets/aistudio/1000101564_90345fdd.jpg')}
                    alt=""
                    aria-hidden="true"
                    className="mb-6 h-40 w-auto rounded-xl bg-white p-3 object-contain shadow-md transition-transform duration-300 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#D9272E] text-white shadow-lg transition-transform duration-200 group-hover:scale-110">
                    <Play className="ml-1 h-7 w-7 fill-white" aria-hidden="true" />
                  </span>
                  <span className="mt-5 font-display text-lg font-bold">
                    {t.video.playBtn}
                  </span>
                  <span className="mt-1 text-xs text-slate-300">
                    {t.video.playSub}
                  </span>
                </button>
              )}
            </div>

            <a
              href={siteConfig.youtubeShortsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#1769AA] hover:text-[#102A56] hover:underline dark:text-sky-400 dark:hover:text-sky-300"
            >
              <span>{t.video.openYt}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </Reveal>

          {/* Right: 3-Step Guide + Interactive Dosage Calculator */}
          <Reveal variant="right" delay={140} className="min-w-0 space-y-8 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-[#F3F5F8] p-5 dark:border-slate-700/80 dark:bg-[#0F1E3A]">
                <p className="font-display text-sm font-extrabold text-[#D9272E] dark:text-[#F87171]">
                  {t.video.step1Title}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#102A56] dark:text-white">
                  {t.video.step1Val}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {t.video.step1Desc}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#F3F5F8] p-5 dark:border-slate-700/80 dark:bg-[#0F1E3A]">
                <p className="font-display text-sm font-extrabold text-[#D9272E] dark:text-[#F87171]">
                  {t.video.step2Title}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#102A56] dark:text-white">
                  {t.video.step2Val}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {t.video.step2Desc}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#F3F5F8] p-5 dark:border-slate-700/80 dark:bg-[#0F1E3A]">
                <p className="font-display text-sm font-extrabold text-[#1769AA] dark:text-sky-400">
                  {t.video.step3Title}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#102A56] dark:text-white">
                  {t.video.step3Val}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {t.video.step3Desc}
                </p>
              </div>
            </div>

            {/* Interactive Dosage Calculator */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-700/80 dark:bg-[#0F1E3A]">
              <div className="flex items-center gap-3">
                <Calculator
                  className="h-5 w-5 text-[#1769AA] dark:text-sky-400"
                  aria-hidden="true"
                />
                <h3 className="font-display text-xl font-bold text-[#102A56] dark:text-white">
                  {t.video.calcTitle}
                </h3>
              </div>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                {t.video.calcDesc}
              </p>

              <div
                role="group"
                aria-label="Pilih jenis kendaraan"
                className="mt-5 flex w-full flex-wrap gap-1.5 rounded-xl bg-[#F3F5F8] p-1 sm:inline-flex sm:w-auto dark:bg-slate-800"
              >
                {fuelModes.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleModeChange(m.id, m.defaultLiters)}
                    aria-pressed={fuelMode === m.id}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${
                      fuelMode === m.id
                        ? 'bg-[#102A56] text-white dark:bg-[#D9272E]'
                        : 'text-slate-600 hover:text-[#102A56] dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2 sm:items-end">
                <div>
                  <label
                    htmlFor="fuel-liters-input"
                    className="block text-sm font-semibold text-[#102A56] dark:text-slate-200"
                  >
                    {t.video.litersLabel}
                  </label>
                  <input
                    id="fuel-liters-input"
                    type="number"
                    min="1"
                    max="1000"
                    step="1"
                    value={litersInput}
                    onChange={(e) => setLitersInput(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base font-bold text-[#102A56] tabular-nums focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    placeholder="Contoh: 30"
                  />
                </div>

                <div className="rounded-xl bg-[#F3F5F8] p-4 dark:bg-slate-800/80">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.video.outputLabel}
                  </p>
                  <p
                    data-testid="dosage-output"
                    className="mt-1 font-display text-3xl font-extrabold text-[#D9272E] tabular-nums dark:text-[#F87171]"
                  >
                    {dosage.amountLabel}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {dosage.formulaNote}
              </p>

              {recommendedProduct && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-700">
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    {t.video.recommended}{' '}
                    <strong className="text-[#102A56] dark:text-white">
                      {dosage.recommendedProductLabel}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(recommendedProduct)}
                    className="text-xs font-bold text-[#1769AA] hover:text-[#102A56] hover:underline dark:text-sky-400 dark:hover:text-sky-300"
                  >
                    {t.video.viewPack}
                  </button>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
