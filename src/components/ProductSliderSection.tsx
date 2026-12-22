import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { FuelCategory, ProductItem } from '../data/products';
import {
  buildProductOrderMessage,
  buildWhatsAppUrl,
  calculateDiscountAmount,
  filterProductsByCategory,
  formatRupiah,
} from '../utils/akashu';
import { resolveAssetPath } from '../utils/assets';
import { Reveal } from './Reveal';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductSliderSectionProps {
  products: ProductItem[];
  activeFilter: 'all' | FuelCategory;
  onFilterChange: (filter: 'all' | FuelCategory) => void;
  onSelectProduct: (product: ProductItem) => void;
}

export function ProductSliderSection({
  products,
  activeFilter,
  onFilterChange,
  onSelectProduct,
}: ProductSliderSectionProps) {
  const { siteConfig, t } = useAppContext();

  const filterOptions: {
    value: 'all' | FuelCategory;
    label: string;
    shortLabel: string;
  }[] = [
    { value: 'all', label: t.slider.all, shortLabel: t.slider.allShort },
    { value: 'bensin', label: t.slider.bensin, shortLabel: t.slider.bensinShort },
    { value: 'diesel', label: t.slider.diesel, shortLabel: t.slider.dieselShort },
  ];

  const filteredProducts = filterProductsByCategory(products, activeFilter);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const [activeSlide, setActiveSlide] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const syncScrollMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollPrev(el.scrollLeft > 8);
    setCanScrollNext(el.scrollLeft < maxScroll - 8);

    const cardWidth = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 24
      : el.clientWidth;
    if (cardWidth > 0) {
      const idx = Math.min(
        Math.max(0, filteredProducts.length - 1),
        Math.max(0, Math.round(el.scrollLeft / cardWidth)),
      );
      setActiveSlide(idx);
    }
  }, [filteredProducts.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior: 'auto' });
    setActiveSlide(0);
    const frame = requestAnimationFrame(syncScrollMetrics);
    return () => cancelAnimationFrame(frame);
  }, [activeFilter, syncScrollMetrics]);

  useEffect(() => {
    window.addEventListener('resize', syncScrollMetrics);
    return () => window.removeEventListener('resize', syncScrollMetrics);
  }, [syncScrollMetrics]);

  const scrollByStep = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 24 : 360;
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.children.item(index) as HTMLElement | null;
    if (card) {
      el.scrollTo({
        left: card.offsetLeft - el.offsetLeft,
        behavior: 'smooth',
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;
    const el = trackRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.isDown || !trackRef.current) return;
    const deltaX = e.clientX - state.startX;
    if (Math.abs(deltaX) > 6) {
      state.moved = true;
      setIsDragging(true);
    }
    trackRef.current.scrollLeft = state.scrollLeft - deltaX * 1.15;
  };

  const endDrag = () => {
    dragStateRef.current.isDown = false;
    setIsDragging(false);
  };

  return (
    <section
      id="produk"
      className="scroll-mt-20 border-t border-slate-200 bg-white py-16 lg:py-24 dark:border-slate-800 dark:bg-[#091224]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading row */}
        <Reveal variant="up">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#D9272E] dark:text-[#F87171]">
              {t.slider.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102A56] sm:text-4xl dark:text-white">
              {t.slider.title}
            </h2>
            <p className="mt-2.5 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <MoveHorizontal
                className="h-4 w-4 shrink-0 text-[#1769AA] dark:text-sky-400"
                aria-hidden="true"
              />
              <span>{t.slider.hint}</span>
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:shrink-0 lg:flex-nowrap">
            {/* Filter segmented control */}
            <div
              role="group"
              aria-label="Filter kategori produk"
              className="flex w-full items-center gap-1 rounded-xl bg-[#F3F5F8] p-1 sm:w-auto dark:bg-slate-800"
            >
              {filterOptions.map((option) => {
                const count = filterProductsByCategory(products, option.value).length;
                const active = activeFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => onFilterChange(option.value)}
                    aria-pressed={active}
                    className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-bold whitespace-nowrap transition-colors duration-150 sm:flex-none sm:px-3.5 sm:text-sm ${
                      active
                        ? 'bg-[#102A56] text-white shadow-xs dark:bg-[#D9272E]'
                        : 'text-slate-600 hover:text-[#102A56] dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    <span className="sm:hidden">
                      {option.shortLabel} ({count})
                    </span>
                    <span className="hidden sm:inline">
                      {option.label} ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Arrow controls */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByStep('prev')}
                disabled={!canScrollPrev}
                aria-label={t.slider.prevAria}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#102A56] transition-colors duration-150 hover:border-[#102A56] hover:bg-[#102A56] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-[#1769AA]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollByStep('next')}
                disabled={!canScrollNext}
                aria-label={t.slider.nextAria}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#102A56] transition-colors duration-150 hover:border-[#102A56] hover:bg-[#102A56] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-[#1769AA]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
        </Reveal>

        {/* Horizontal Swipeable Slider Track */}
        <Reveal variant="up" delay={120}>
        <div
          ref={trackRef}
          data-testid="product-slider-track"
          onScroll={syncScrollMetrics}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          className={`no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 pt-1 sm:gap-6 ${
            isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
          }`}
        >
          {filteredProducts.map((product) => {
            const discount = calculateDiscountAmount(
              product.normalPrice,
              product.currentPrice,
            );
            const waUrl = buildWhatsAppUrl(
              buildProductOrderMessage(product, 1, {
                ownerName: siteConfig.ownerName,
              }),
              siteConfig.whatsappNumber,
            );

            return (
              <article
                key={product.id}
                data-testid={`product-card-${product.id}`}
                className="group flex w-[85%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md sm:w-[46%] lg:w-[29%] dark:border-slate-700/80 dark:bg-[#0F1E3A]"
              >
                {/* Uniform Studio Product Image (light backdrop keeps JPG bottles clean in dark mode) */}
                <div className="relative flex aspect-[4/3] items-center justify-center bg-[#F3F5F8] p-6 dark:bg-slate-100">
                  {product.badgeText && (
                    <span
                      className={`absolute left-4 top-4 text-xs font-bold ${
                        product.category === 'bensin'
                          ? 'text-[#D9272E]'
                          : 'text-[#1769AA]'
                      }`}
                    >
                      {product.badgeText}
                    </span>
                  )}
                  <span className="absolute right-4 top-4 text-xs font-semibold text-slate-600 tabular-nums">
                    {product.volumeLabel}
                  </span>
                  <img
                    src={resolveAssetPath(product.images[0].src)}
                    alt={product.images[0].alt}
                    loading="lazy"
                    draggable={false}
                    className="h-44 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 sm:h-48"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span
                      className={
                        product.category === 'bensin'
                          ? 'text-[#D9272E] dark:text-[#F87171]'
                          : 'text-[#1769AA] dark:text-sky-400'
                      }
                    >
                      {product.fuelLabel}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{product.vehicleTarget}</span>
                  </p>

                  <h3 className="mt-2 font-display text-xl font-bold leading-snug text-[#102A56] dark:text-white">
                    {product.name}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {product.summary}
                  </p>

                  <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs font-medium text-slate-700 dark:border-slate-700/80 dark:text-slate-300">
                    {product.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className={`mt-1.5 h-1 w-1 shrink-0 rounded-full ${
                            product.category === 'bensin'
                              ? 'bg-[#D9272E]'
                              : 'bg-[#1769AA] dark:bg-sky-400'
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Baseline-aligned Price & CTAs */}
                  <div className="mt-auto pt-6">
                    <div className="flex items-end justify-between gap-2 border-t border-slate-100 pt-4 tabular-nums dark:border-slate-700/80">
                      <div>
                        {product.normalPrice ? (
                          <p className="text-xs text-slate-400 line-through">
                            {formatRupiah(product.normalPrice)}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400">{t.slider.unitPrice}</p>
                        )}
                        <p className="font-display text-2xl font-extrabold text-[#102A56] dark:text-white">
                          {formatRupiah(product.currentPrice)}
                        </p>
                      </div>
                      {discount > 0 && (
                        <p className="text-xs font-bold text-[#D9272E] dark:text-[#F87171]">
                          {t.slider.discount} {formatRupiah(discount)}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-[#102A56] whitespace-nowrap transition-colors duration-150 hover:border-[#102A56] hover:bg-slate-50 sm:text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                      >
                        {t.slider.detailBtn}
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#D9272E] px-3 py-2.5 text-xs font-bold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#B61C22] sm:text-sm"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.slider.orderBtn}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom Progress & Quick Slide Selector */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="flex items-center gap-2" role="tablist" aria-label="Posisi slide produk">
            {filteredProducts.map((product, idx) => (
              <button
                key={product.id}
                type="button"
                role="tab"
                aria-selected={idx === activeSlide}
                aria-label={`Tampilkan ${product.name}`}
                onClick={() => scrollToIndex(idx)}
                className={`h-2 rounded-full transition-all duration-200 ${
                  idx === activeSlide
                    ? 'w-8 bg-[#D9272E]'
                    : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500'
                }`}
              />
            ))}
          </div>

          <p className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
            {t.slider.showingPrefix} {Math.min(activeSlide + 1, filteredProducts.length)}{' '}
            {t.slider.showingOf} {filteredProducts.length} · *{t.slider.disclaimerShort}
          </p>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
