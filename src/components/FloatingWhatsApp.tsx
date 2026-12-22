import { useAppContext } from '../context/AppContext';
import { buildWhatsAppUrl } from '../utils/akashu';
import { WhatsAppIcon } from './WhatsAppIcon';

export function FloatingWhatsApp() {
  const { siteConfig, t } = useAppContext();

  const waUrl = buildWhatsAppUrl(
    `Halo Admin AKASHU (${siteConfig.ownerName}), saya ingin konsultasi dan memesan produk AKASHU Liquid Racing Booster.`,
    siteConfig.whatsappNumber,
  );

  return (
    <a
      data-testid="floating-wa-button"
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${t.floating.ariaPrefix} ${siteConfig.ownerName} (${siteConfig.whatsappDisplay})`}
      className="fixed bottom-4 right-4 z-30 flex h-12 items-center gap-2 rounded-full bg-[#128C46] px-3 text-white shadow-lg transition-transform duration-150 hover:scale-105 hover:bg-[#0E743A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128C46] sm:bottom-5 sm:right-5 sm:px-4"
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" />
      <span className="hidden text-left leading-tight sm:block">
        <span className="block text-[10px] font-medium text-emerald-50">
          {siteConfig.ownerName}
        </span>
        <span className="block text-xs font-bold tabular-nums">
          {siteConfig.whatsappDisplay}
        </span>
      </span>
    </a>
  );
}
