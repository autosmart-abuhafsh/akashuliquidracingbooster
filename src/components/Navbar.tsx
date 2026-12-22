import { useEffect, useState } from 'react';
import { Globe, Lock, Menu, Moon, Sun, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { buildWhatsAppUrl } from '../utils/akashu';
import { resolveAssetPath } from '../utils/assets';
import { WhatsAppIcon } from './WhatsAppIcon';

export function Navbar() {
  const {
    theme,
    toggleTheme,
    lang,
    setLang,
    t,
    siteConfig,
    isAdminAuthenticated,
    openAdminLogin,
  } = useAppContext();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#beranda', label: t.nav.home },
    { href: '#produk', label: t.nav.products },
    { href: '#tentang', label: t.nav.about },
    { href: '#keagenan', label: t.nav.agency },
    { href: '#daftar-agen', label: t.nav.register },
  ];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headerOrderUrl = buildWhatsAppUrl(
    `Halo Admin AKASHU (${siteConfig.ownerName}), saya ingin konsultasi dan memesan produk AKASHU Liquid Racing Booster.`,
    siteConfig.whatsappNumber,
  );

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-[#0B162C]/95'
          : 'border-b border-transparent bg-white/90 backdrop-blur-sm dark:bg-[#091224]/90'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Brand logo */}
        <a
          href="#beranda"
          onClick={() => setMobileOpen(false)}
          className="flex shrink-0 items-center whitespace-nowrap rounded-lg bg-white px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#102A56]"
          aria-label="AKASHU Beranda"
        >
          <img
            src={resolveAssetPath(siteConfig.logoPath)}
            alt={`${siteConfig.brandName} Liquid Racing Booster`}
            className="h-9 w-auto object-contain sm:h-10"
            referrerPolicy="no-referrer"
          />
        </a>

        {/* Zone 2: Primary navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-6 text-sm font-semibold text-[#102A56] lg:flex dark:text-slate-200"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative shrink-0 whitespace-nowrap py-1 transition-colors duration-150 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-[#D9272E] after:transition-all after:duration-200 hover:text-[#D9272E] hover:after:w-full dark:hover:text-[#F87171]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Utilities & Primary Action */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Language Switch */}
          <button
            type="button"
            data-testid="lang-toggle-btn"
            onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
            aria-label={lang === 'id' ? 'Switch language to English' : 'Ubah bahasa ke Indonesia'}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-[#102A56] whitespace-nowrap transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Globe className="h-3.5 w-3.5 text-[#1769AA] dark:text-sky-400" aria-hidden="true" />
            <span>{lang === 'id' ? 'ID' : 'EN'}</span>
          </button>

          {/* Theme Switch */}
          <button
            type="button"
            data-testid="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.nav.lightMode : t.nav.darkMode}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#102A56] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Admin Button */}
          <button
            type="button"
            data-testid="admin-open-btn"
            onClick={() => {
              setMobileOpen(false);
              openAdminLogin();
            }}
            aria-label={isAdminAuthenticated ? t.nav.adminOpen : t.nav.admin}
            className={`hidden h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold whitespace-nowrap transition-colors sm:inline-flex ${
              isAdminAuthenticated
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-[#102A56] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isAdminAuthenticated ? t.nav.adminOpen : t.nav.admin}</span>
          </button>

          {/* Primary WhatsApp CTA */}
          <a
            href={headerOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden shrink-0 items-center gap-2 rounded-lg bg-[#D9272E] px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#B61C22] sm:inline-flex sm:text-sm"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span className="hidden xl:inline">{t.nav.orderWa}</span>
            <span className="xl:hidden">WA</span>
          </a>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#102A56] hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
            aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden dark:border-slate-800 dark:bg-[#0B162C]"
        >
          <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-base font-semibold text-[#102A56] hover:text-[#D9272E] dark:text-slate-100 dark:hover:text-[#F87171]"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openAdminLogin();
              }}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-[#102A56] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <Lock className="h-4 w-4" />
              <span>{isAdminAuthenticated ? t.nav.adminOpen : t.nav.admin}</span>
            </button>
            <a
              href={headerOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#D9272E] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#B61C22]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
