import { Clock, Package, Truck } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Reveal } from './Reveal';

export function ShippingSection() {
  const { t } = useAppContext();

  return (
    <section
      id="pengiriman"
      className="scroll-mt-20 overflow-x-clip border-t border-slate-200 bg-[#F3F5F8] py-16 lg:py-20 dark:border-slate-800 dark:bg-[#0D1A33]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="up" className="max-w-2xl">
          <p className="text-sm font-semibold text-[#1769AA] dark:text-sky-400">
            {t.shipping.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102A56] sm:text-4xl dark:text-white">
            {t.shipping.title}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            {t.shipping.subtitle}
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Octane Booster 100 ml */}
          <Reveal variant="left" delay={80} className="h-full">
          <article className="h-full rounded-2xl border border-slate-200 bg-white p-6 transition-shadow duration-300 hover:shadow-md sm:p-8 dark:border-slate-700/80 dark:bg-[#0F1E3A]">
            <p className="text-xs font-bold text-[#D9272E] dark:text-[#F87171]">
              AKASHU Octane Booster 100 ml (Bensin)
            </p>
            <h3 className="mt-1.5 font-display text-xl font-bold text-[#102A56] dark:text-white">
              {t.shipping.gasCardTitle}
            </h3>

            <ul className="mt-5 space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#D9272E] dark:text-[#F87171]"
                  aria-hidden="true"
                />
                <span>
                  Order sebelum pukul <strong className="tabular-nums text-[#102A56] dark:text-white">16.30 WIB</strong> akan dikirim pada hari yang sama.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <span>
                  Order setelah pukul <strong className="tabular-nums text-[#102A56] dark:text-white">17.00 WIB</strong> akan dikirim pada hari berikutnya.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Package
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1769AA] dark:text-sky-400"
                  aria-hidden="true"
                />
                <span>Hari libur dan hari Minggu tetap buka.</span>
              </li>
              <li className="flex items-start gap-3">
                <Truck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1769AA] dark:text-sky-400"
                  aria-hidden="true"
                />
                <span>
                  Update nomor resi dilakukan setiap pukul{' '}
                  <strong className="tabular-nums text-[#102A56] dark:text-white">20.00 WIB</strong>.
                </span>
              </li>
            </ul>
          </article>
          </Reveal>

          {/* Cetane Diesel 100 ml */}
          <Reveal variant="right" delay={160} className="h-full">
          <article className="h-full rounded-2xl border border-slate-200 bg-white p-6 transition-shadow duration-300 hover:shadow-md sm:p-8 dark:border-slate-700/80 dark:bg-[#0F1E3A]">
            <p className="text-xs font-bold text-[#1769AA] dark:text-sky-400">
              AKASHU Cetane Diesel 100 ml (Bio Solar)
            </p>
            <h3 className="mt-1.5 font-display text-xl font-bold text-[#102A56] dark:text-white">
              {t.shipping.dieselCardTitle}
            </h3>

            <ul className="mt-5 space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-3">
                <Truck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1769AA] dark:text-sky-400"
                  aria-hidden="true"
                />
                <span>
                  Pengiriman wilayah Pulau Jawa dapat menggunakan{' '}
                  <strong className="text-[#102A56] dark:text-white">J&amp;T</strong>,{' '}
                  <strong className="text-[#102A56] dark:text-white">JNE</strong>, dan{' '}
                  <strong className="text-[#102A56] dark:text-white">Wahana</strong>.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#D9272E] dark:text-[#F87171]"
                  aria-hidden="true"
                />
                <span>
                  Batas order pukul <strong className="tabular-nums text-[#102A56] dark:text-white">16.00 WIB</strong>. Order di luar jam tersebut berpotensi dikirim hari berikutnya.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Package
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1769AA] dark:text-sky-400"
                  aria-hidden="true"
                />
                <span>
                  Hari kerja Senin–Sabtu. Untuk hari Minggu, silakan chat
                  terlebih dahulu agar pesanan dapat dikirim pada hari yang sama.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Package
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#D9272E] dark:text-[#F87171]"
                  aria-hidden="true"
                />
                <span>
                  Penawaran <strong className="text-[#102A56] dark:text-white">FREE SHIPPING</strong> tercantum pada materi
                  produk Cetane Diesel 100 ml (konfirmasi syarat via WhatsApp).
                </span>
              </li>
            </ul>
          </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
