import { Lock } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { buildWhatsAppUrl } from '../utils/akashu';
import { resolveAssetPath } from '../utils/assets';
import { Reveal } from './Reveal';
import { WhatsAppIcon } from './WhatsAppIcon';

export function Footer() {
  const { siteConfig, t, openAdminLogin } = useAppContext();

  const footerLinks = [
    { href: '#beranda', label: t.nav.home },
    { href: '#produk', label: t.nav.products },
    { href: '#tentang', label: t.nav.about },
    { href: '#keagenan', label: t.nav.agency },
    { href: '#daftar-agen', label: t.nav.register },
    { href: '#kontak', label: 'Kontak' },
  ];

  const waUrl = buildWhatsAppUrl(
    `Halo Admin AKASHU (${siteConfig.ownerName}), saya ingin konsultasi dan memesan produk AKASHU Liquid Racing Booster.`,
    siteConfig.whatsappNumber,
  );

  return (
    <footer
      id="kontak"
      className="bg-[#0B1D3D] pb-20 pt-14 text-slate-200 sm:pb-14 dark:bg-[#050A14]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="up">
        <div className="grid gap-10 border-b border-white/15 pb-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="min-w-0 lg:col-span-5">
            <div className="inline-block rounded-lg bg-white px-3 py-2">
              <img
                src={resolveAssetPath(siteConfig.logoPath)}
                alt={`${siteConfig.brandName} Liquid Racing Booster`}
                className="h-8 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            <p className="mt-4 font-display text-lg font-bold text-white">
              {siteConfig.tagline}
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
              {t.footer.description}
            </p>
            <p className="mt-4 text-sm font-semibold text-sky-300">
              {siteConfig.brandName} — {siteConfig.brandAcronym}.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="min-w-0 lg:col-span-3">
            <h3 className="font-display text-sm font-bold text-white">
              {t.footer.navTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openAdminLogin}
                  className="inline-flex items-center gap-1.5 text-slate-300 transition-colors hover:text-white"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.footer.adminLink}</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="min-w-0 lg:col-span-4">
            <h3 className="font-display text-sm font-bold text-white">
              {t.footer.contactTitle}
            </h3>
            <p className="mt-4 text-sm text-slate-300">
              {siteConfig.ownerRole}
            </p>
            <p className="mt-0.5 font-display text-lg font-bold text-white">
              {siteConfig.ownerName}
            </p>
            <p className="mt-1 text-sm text-slate-300 tabular-nums">
              WhatsApp: {siteConfig.whatsappDisplay}
            </p>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#D9272E] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B61C22]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>{t.footer.chatBtn}</span>
            </a>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="mt-8 space-y-4">
          <p className="max-w-4xl text-xs leading-relaxed text-slate-300">
            <strong className="text-white">{t.footer.infoNote}</strong>{' '}
            {siteConfig.disclaimer}
          </p>
          <div className="flex flex-col gap-2 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {siteConfig.brandName} Liquid Racing Booster ·{' '}
              {siteConfig.ownerName}
            </p>
            <p className="tabular-nums">{siteConfig.lemigasCode}</p>
          </div>
        </div>
        </Reveal>
      </div>
    </footer>
  );
}
