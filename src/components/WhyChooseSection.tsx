import {
  Briefcase,
  FlaskConical,
  Fuel,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { ADVANTAGES } from '../data/products';

const ICONS = [ShieldCheck, FlaskConical, Wrench, Fuel, Briefcase];

export function WhyChooseSection() {
  const { t } = useAppContext();
  const [first, second, ...rest] = ADVANTAGES;

  return (
    <section
      id="tentang"
      className="scroll-mt-20 border-t border-slate-200 bg-[#F3F5F8] py-16 lg:py-24 dark:border-slate-800 dark:bg-[#0D1A33]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#D9272E] dark:text-[#F87171]">
            {t.why.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102A56] sm:text-4xl dark:text-white">
            {t.why.title}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            {t.why.subtitle}
          </p>
        </div>

        {/* Asymmetric Top Row */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-slate-700/80 dark:bg-[#0F1E3A]">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-display text-sm font-extrabold text-[#D9272E] tabular-nums dark:text-[#F87171]">
                  {first.number}.
                </span>
                <ShieldCheck
                  className="h-5 w-5 text-[#1769AA] dark:text-sky-400"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#102A56] dark:text-white">
                {first.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {first.description}
              </p>

              {first.quote && (
                <blockquote className="mt-5 rounded-xl border border-slate-200 bg-[#F3F5F8] p-4 dark:border-slate-700 dark:bg-slate-800/70">
                  <p className="text-sm italic leading-relaxed text-slate-700 dark:text-slate-200">
                    {first.quote.text}
                  </p>
                  <footer className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {first.quote.source}
                  </footer>
                </blockquote>
              )}
            </div>

            {first.highlightTag && (
              <p className="mt-5 text-xs font-bold text-[#1769AA] tabular-nums dark:text-sky-400">
                {first.highlightTag}
              </p>
            )}
          </article>

          <article className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5 dark:border-slate-700/80 dark:bg-[#0F1E3A]">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-display text-sm font-extrabold text-[#D9272E] tabular-nums dark:text-[#F87171]">
                  {second.number}.
                </span>
                <FlaskConical
                  className="h-5 w-5 text-[#1769AA] dark:text-sky-400"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#102A56] dark:text-white">
                {second.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {second.description}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-5 text-center dark:border-slate-700">
              <div>
                <p className="font-display text-xl font-extrabold text-[#102A56] tabular-nums dark:text-white">
                  2006
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.why.statStart}
                </p>
              </div>
              <div>
                <p className="font-display text-base font-extrabold text-[#102A56] sm:text-xl dark:text-white">
                  LEMIGAS
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.why.statStandard}
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-extrabold text-[#102A56] dark:text-white">
                  3 Lab
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.why.statLab}
                </p>
              </div>
            </div>
          </article>
        </div>

        {/* Bottom Row */}
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {rest.map((item, idx) => {
            const Icon = ICONS[idx + 2];
            return (
              <article
                key={item.number}
                className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 dark:border-slate-700/80 dark:bg-[#0F1E3A]"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-display text-sm font-extrabold text-[#D9272E] tabular-nums dark:text-[#F87171]">
                    {item.number}.
                  </span>
                  <Icon
                    className="h-5 w-5 text-[#1769AA] dark:text-sky-400"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#102A56] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
                {item.number === '05' && (
                  <a
                    href="#keagenan"
                    className="mt-auto pt-4 text-sm font-bold text-[#D9272E] hover:underline dark:text-[#F87171]"
                  >
                    {t.why.partnerLink}
                  </a>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
