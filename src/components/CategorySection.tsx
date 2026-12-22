import { ArrowRight, Check } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { FuelCategory } from '../data/products';
import { resolveAssetPath } from '../utils/assets';
import { Reveal } from './Reveal';

interface CategorySectionProps {
  onSelectCategory: (category: FuelCategory) => void;
}

export function CategorySection({ onSelectCategory }: CategorySectionProps) {
  const { siteConfig, products, t } = useAppContext();
  const gasolineCount = products.filter((p) => p.category === 'bensin').length;
  const dieselCount = products.filter((p) => p.category === 'diesel').length;

  return (
    <section className="overflow-x-clip border-t border-slate-200 bg-[#F3F5F8] py-16 lg:py-20 dark:border-slate-800 dark:bg-[#0D1A33]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="up" className="max-w-2xl">
          <p className="text-sm font-semibold text-[#1769AA] dark:text-sky-400">
            {t.category.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102A56] sm:text-4xl dark:text-white">
            {t.category.title}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            {t.category.subtitle}
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Gasoline / Bensin */}
          <Reveal variant="left" delay={80} className="h-full">
          <article className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow duration-300 hover:shadow-md dark:border-slate-700/80 dark:bg-[#0F1E3A]">
            <div className="grid flex-1 gap-6 p-6 sm:grid-cols-12 sm:p-8">
              <div className="flex min-w-0 flex-col justify-between sm:col-span-7">
                <div>
                  <p className="text-xs font-bold text-[#D9272E] dark:text-[#F87171]">
                    {t.category.gasolineKicker} · {siteConfig.lemigasCode}
                  </p>
                  <h3 className="mt-2 text-2xl font-extrabold text-[#102A56] dark:text-white">
                    {siteConfig.brandName} Racing Booster
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.category.gasolineDesc}
                  </p>

                  <ul className="mt-5 space-y-2">
                    {t.category.gasolinePoints.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#D9272E] dark:text-[#F87171]"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => onSelectCategory('bensin')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#D9272E] px-5 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#B61C22]"
                  >
                    <span>
                      {t.category.gasolineCta} ({gasolineCount})
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex min-w-0 items-center justify-center rounded-xl bg-[#F3F5F8] p-5 sm:col-span-5 dark:bg-slate-100">
                <img
                  src={resolveAssetPath('/assets/aistudio/1000101564_90345fdd.jpg')}
                  alt="AKASHU Racing Booster Octane Bensin 100 ml"
                  className="h-52 w-auto object-contain mix-blend-multiply sm:h-60"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </article>
          </Reveal>

          {/* Diesel / Bio Solar */}
          <Reveal variant="right" delay={160} className="h-full">
          <article className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow duration-300 hover:shadow-md dark:border-slate-700/80 dark:bg-[#0F1E3A]">
            <div className="grid flex-1 gap-6 p-6 sm:grid-cols-12 sm:p-8">
              <div className="flex min-w-0 flex-col justify-between sm:col-span-7">
                <div>
                  <p className="text-xs font-bold text-[#1769AA] dark:text-sky-400">
                    {t.category.dieselKicker}
                  </p>
                  <h3 className="mt-2 text-2xl font-extrabold text-[#102A56] dark:text-white">
                    {siteConfig.brandName} Cetane Diesel
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.category.dieselDesc}
                  </p>

                  <ul className="mt-5 space-y-2">
                    {t.category.dieselPoints.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#1769AA] dark:text-sky-400"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => onSelectCategory('diesel')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#102A56] px-5 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#1769AA] dark:bg-[#1769AA] dark:hover:bg-sky-600"
                  >
                    <span>
                      {t.category.dieselCta} ({dieselCount})
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex min-w-0 items-center justify-center rounded-xl bg-[#F3F5F8] p-5 sm:col-span-5 dark:bg-slate-100">
                <img
                  src={resolveAssetPath('/assets/aistudio/1000101561_3b46a6fa.jpg')}
                  alt="AKASHU Racing Booster Cetane Diesel 100 ml"
                  className="h-52 w-auto object-contain mix-blend-multiply sm:h-60"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
