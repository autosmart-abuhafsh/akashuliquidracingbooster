import { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { ProductItem } from '../data/products';
import { buildWhatsAppUrl, formatRupiah } from '../utils/akashu';
import { resolveAssetPath } from '../utils/assets';
import { Reveal } from './Reveal';
import { WhatsAppIcon } from './WhatsAppIcon';

interface HeroSectionProps {
  products: ProductItem[];
  onSelectProduct: (product: ProductItem) => void;
}

const FEATURED_IDS = ['octane-100ml', 'cetane-diesel-100ml', 'cetane-diesel-10ml'];

export function HeroSection({ products, onSelectProduct }: HeroSectionProps) {
  const { siteConfig, t } = useAppContext();

  const featuredProducts = FEATURED_IDS.map((id) =>
    products.find((p) => p.id === id),
  ).filter((p): p is ProductItem => Boolean(p));

  const selectorList =
    featuredProducts.length > 0 ? featuredProducts : products.slice(0, 3);

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < selectorList.length ? activeIndex : 0;
  const activeProduct = selectorList[safeIndex] ?? products[0];

  const consultUrl = buildWhatsAppUrl(
    `Halo Admin AKASHU (${siteConfig.ownerName}), saya ingin konsultasi & memesan produk AKASHU Liquid Racing Booster.`,
    siteConfig.whatsappNumber,
  );

  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-white dark:bg-[#091224]"
    >
      {/* Subtle geometric automotive speedlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-24 -top-24 h-[520px] w-[520px] rounded-full bg-[#1769AA]/[0.06] dark:bg-[#1769AA]/[0.14]" />
        <div className="absolute bottom-0 right-1/4 h-[3px] w-[420px] -rotate-12 bg-[#D9272E]/20" />
        <div className="absolute right-0 top-0 hidden h-full w-[44%] -skew-x-6 translate-x-16 bg-[#F3F5F8] lg:block dark:bg-[#0F1E3A]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pb-14 lg:pt-10">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left column */}
          <div className="flex min-w-0 flex-col justify-center lg:col-span-6">
            <p className="animate-hero-stagger-1 break-words text-sm font-semibold text-[#D9272E] dark:text-[#F87171]">
              {t.hero.eyebrowPrefix} · {siteConfig.lemigasCode}
            </p>

            <h1 className="animate-hero-stagger-2 mt-2.5 text-[2.15rem] font-extrabold leading-[1.06] tracking-tight text-[#102A56] sm:text-5xl lg:text-[3.5rem] dark:text-white">
              {siteConfig.brandName} Liquid Racing Booster
            </h1>

            <p className="animate-hero-stagger-2 mt-2.5 font-display text-lg font-bold text-[#1769AA] sm:text-xl dark:text-sky-400">
              {siteConfig.tagline}
            </p>

            <p className="animate-hero-stagger-3 mt-3.5 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {t.hero.description}
            </p>

            <ul className="animate-hero-stagger-3 mt-5 grid gap-2 sm:grid-cols-2">
              {t.hero.benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex min-w-0 items-start gap-2.5 text-sm font-medium text-[#102A56] dark:text-slate-200"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#D9272E] dark:text-[#F87171]"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 break-words">{benefit}</span>
                </li>
              ))}
            </ul>

            <p className="animate-hero-stagger-4 mt-4 text-sm font-semibold text-[#102A56] dark:text-white">
              {t.hero.highlightLine}
            </p>

            <div className="animate-hero-stagger-5 mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <a
                href={consultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-w-0 items-center justify-center gap-2 rounded-lg bg-[#D9272E] px-5 py-3 text-sm font-bold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#B61C22] sm:px-6"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>{t.hero.ctaConsult}</span>
              </a>

              <a
                href="#produk"
                className="inline-flex min-w-0 items-center justify-center gap-2 rounded-lg border border-[#102A56] bg-white px-4 py-3 text-sm font-bold text-[#102A56] whitespace-nowrap transition-colors duration-150 hover:bg-[#102A56] hover:text-white sm:px-5 dark:border-slate-500 dark:bg-slate-800/80 dark:text-white dark:hover:bg-[#1769AA] dark:hover:border-[#1769AA]"
              >
                <span>{t.hero.ctaProducts}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="#keagenan"
                className="shrink-0 whitespace-nowrap px-2 py-2 text-sm font-semibold text-[#1769AA] underline-offset-4 hover:underline dark:text-sky-400"
              >
                {t.hero.ctaAgency}
              </a>
            </div>
          </div>

          {/* Right column: Interactive Real Bottle Stage */}
          {activeProduct && (
            <div className="animate-hero-stagger-3 flex min-w-0 flex-col justify-between lg:col-span-6">
              <div className="relative flex w-full max-w-full flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F3F5F8] p-4 sm:p-6 lg:bg-white/95 dark:border-slate-700/80 dark:bg-[#0F1E3A] dark:lg:bg-[#0F1E3A]/95">
                {/* Top subtle header */}
                <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 pb-3.5 sm:gap-4 dark:border-slate-700">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {activeProduct.fuelLabel} · {activeProduct.volumeLabel}
                    </p>
                    <p className="mt-0.5 truncate font-display text-base font-bold text-[#102A56] sm:text-lg dark:text-white">
                      {activeProduct.shortName} {activeProduct.volumeLabel}
                    </p>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    {activeProduct.normalPrice && (
                      <p className="text-[11px] text-slate-400 line-through sm:text-xs">
                        {formatRupiah(activeProduct.normalPrice)}
                      </p>
                    )}
                    <p className="font-display text-lg font-extrabold text-[#D9272E] sm:text-xl dark:text-[#F87171]">
                      {formatRupiah(activeProduct.currentPrice)}
                    </p>
                  </div>
                </div>

                {/* Product visual in crisp light studio pad */}
                <div className="relative my-3 flex min-h-[240px] items-center justify-center overflow-hidden rounded-xl bg-white/70 p-4 sm:min-h-[300px] dark:bg-slate-100">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(activeProduct)}
                    className="group relative flex h-full w-full items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#102A56]"
                    aria-label={`Lihat detail ${activeProduct.name}`}
                  >
                    <div
                      aria-hidden="true"
                      className={`absolute h-56 w-56 rounded-full border transition-colors duration-300 sm:h-64 sm:w-64 ${
                        activeProduct.category === 'bensin'
                          ? 'border-[#D9272E]/15 bg-[#D9272E]/[0.04]'
                          : 'border-[#1769AA]/15 bg-[#1769AA]/[0.05]'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className={`absolute h-40 w-40 rounded-full transition-colors duration-300 sm:h-48 sm:w-48 ${
                        activeProduct.category === 'bensin'
                          ? 'bg-[#D9272E]/[0.08]'
                          : 'bg-[#1769AA]/[0.10]'
                      }`}
                    />
                    <img
                      key={activeProduct.id}
                      src={resolveAssetPath(activeProduct.images[0].src)}
                      alt={activeProduct.images[0].alt}
                      className="animate-float-subtle relative z-10 h-56 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 sm:h-72"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                </div>

                {/* Selector tabs */}
                <div className="grid grid-cols-3 gap-1.5 pt-1 sm:gap-2">
                  {selectorList.map((product, index) => {
                    const isActive = index === safeIndex;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        aria-pressed={isActive}
                        className={`flex min-w-0 w-full flex-col items-center gap-1 rounded-xl border p-1.5 text-center transition-colors duration-150 sm:flex-row sm:items-center sm:gap-2 sm:p-2 sm:text-left ${
                          isActive
                            ? product.category === 'bensin'
                              ? 'border-[#D9272E] bg-[#D9272E]/[0.06] dark:bg-[#D9272E]/20'
                              : 'border-[#1769AA] bg-[#1769AA]/[0.07] dark:bg-[#1769AA]/25'
                            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-slate-500'
                        }`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white p-0.5 sm:h-10 sm:w-10">
                          <img
                            src={resolveAssetPath(product.images[0].src)}
                            alt=""
                            aria-hidden="true"
                            className="h-full w-full object-contain mix-blend-multiply"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className="min-w-0 w-full">
                          <span className="block truncate text-[10px] font-bold leading-tight text-[#102A56] sm:text-xs dark:text-white">
                            {product.category === 'bensin' ? 'Octane' : 'Diesel'}{' '}
                            {product.volumeLabel}
                          </span>
                          <span className="block truncate text-[10px] font-medium text-slate-500 tabular-nums sm:text-[11px] dark:text-slate-300">
                            {formatRupiah(product.currentPrice)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200/70 pt-3 sm:gap-4 dark:border-slate-700">
                  <span className="min-w-0 truncate text-xs text-slate-500 dark:text-slate-400">
                    {activeProduct.subtitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(activeProduct)}
                    className="shrink-0 whitespace-nowrap text-xs font-bold text-[#102A56] hover:text-[#D9272E] dark:text-sky-300 dark:hover:text-[#F87171]"
                  >
                    {t.hero.viewDetail}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Full-width verified anchor strip */}
        <Reveal variant="up" delay={120}>
          <div className="mt-8 grid gap-5 border-t border-slate-200 pt-6 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-[#1769AA] dark:text-sky-400"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.hero.statTestNo}
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#102A56] tabular-nums dark:text-white">
                {siteConfig.lemigasCode}
              </p>
            </div>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.hero.statTrackRecord}
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#102A56] dark:text-white">
              {t.hero.statTrackRecordVal}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.hero.statSizes}
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#102A56] dark:text-white">
              {t.hero.statSizesVal}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {siteConfig.ownerRole}
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#102A56] tabular-nums dark:text-white">
              {siteConfig.ownerName} · {siteConfig.whatsappDisplay}
            </p>
          </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
