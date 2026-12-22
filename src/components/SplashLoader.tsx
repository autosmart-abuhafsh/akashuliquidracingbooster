import { useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { resolveAssetPath } from '../utils/assets';

interface SplashLoaderProps {
  onComplete: () => void;
  durationMs?: number;
}

export function SplashLoader({ onComplete, durationMs = 3500 }: SplashLoaderProps) {
  const { siteConfig, t } = useAppContext();
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, Math.max(0, durationMs - 450));

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, durationMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [durationMs, onComplete]);

  return (
    <div
      data-testid="splash-loader"
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 transition-opacity duration-500 dark:bg-[#091224] ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <div className="animate-splash-logo flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-8 py-6 shadow-lg dark:border-slate-700/80 dark:bg-slate-50">
          <img
            src={resolveAssetPath(siteConfig.logoPath)}
            alt={siteConfig.brandName}
            className="h-16 w-auto object-contain sm:h-20"
            referrerPolicy="no-referrer"
          />
        </div>

        <p className="mt-6 font-display text-lg font-extrabold tracking-tight text-[#102A56] dark:text-white">
          {siteConfig.brandName} Liquid Racing Booster
        </p>
        <p className="mt-1 text-sm font-medium text-[#1769AA] dark:text-sky-300">
          {t.splash.subtext}
        </p>

        {/* Progress Bar */}
        <div className="mt-6 h-1.5 w-full max-w-[240px] overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div className="animate-splash-progress h-full w-full rounded-full bg-gradient-to-r from-[#D9272E] via-[#1769AA] to-[#102A56]" />
        </div>

        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
          {t.splash.loadingText}
        </p>
      </div>
    </div>
  );
}
