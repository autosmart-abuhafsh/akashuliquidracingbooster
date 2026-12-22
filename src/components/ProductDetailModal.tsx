import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Minus,
  Plus,
  Truck,
  X,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { ProductItem } from '../data/products';
import type { OrderRecord } from '../utils/appsScriptTemplates';
import {
  buildProductOrderMessage,
  buildWhatsAppUrl,
  calculateDiscountAmount,
  formatRupiah,
  validateOrderForm,
  type OrderFormData,
  type OrderFormErrors,
} from '../utils/akashu';
import { resolveAssetPath } from '../utils/assets';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
}

type DetailTab = 'benefits' | 'usage' | 'compatibility' | 'shipping' | 'order';

const EMPTY_ORDER_FORM: OrderFormData = {
  customerName: '',
  customerWhatsapp: '',
  customerCity: '',
  customerAddress: '',
  paymentMethod: 'Transfer Bank / Konfirmasi WA',
  notes: '',
};

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const { siteConfig, submitOrder, t } = useAppContext();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<DetailTab>('benefits');
  const [useBonusPromo, setUseBonusPromo] = useState(false);

  const [orderForm, setOrderForm] = useState<OrderFormData>(EMPTY_ORDER_FORM);
  const [orderErrors, setOrderErrors] = useState<OrderFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setSelectedImageIdx(0);
      setActiveTab('benefits');
      setUseBonusPromo(false);
      setOrderForm(EMPTY_ORDER_FORM);
      setOrderErrors({});
      setCompletedOrder(null);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const activeImage = product.images[selectedImageIdx] ?? product.images[0];
  const discount = calculateDiscountAmount(product.normalPrice, product.currentPrice);
  const subtotal = product.currentPrice * quantity;
  const isPromoActive = Boolean(
    product.promo && useBonusPromo && quantity >= product.promo.minQty,
  );
  const waUrl = buildWhatsAppUrl(
    buildProductOrderMessage(product, quantity, {
      isBonusPromo: isPromoActive,
      ownerName: siteConfig.ownerName,
    }),
    siteConfig.whatsappNumber,
  );

  const hasCompatibility = Boolean(
    (product.fuelLineParts && product.fuelLineParts.length > 0) ||
      (product.compatibleVehicles && product.compatibleVehicles.length > 0) ||
      (product.usageScope && product.usageScope.length > 0),
  );

  const tabs: { id: DetailTab; label: string }[] = [
    { id: 'order', label: t.modal.orderNowTab },
    { id: 'benefits', label: t.modal.tabBenefits },
    { id: 'usage', label: t.modal.tabUsage },
    ...(hasCompatibility
      ? [{ id: 'compatibility' as DetailTab, label: t.modal.tabCompat }]
      : []),
    { id: 'shipping', label: t.modal.tabShipping },
  ];

  const handleBonusClick = () => {
    if (!product.promo) return;
    setQuantity(product.promo.minQty);
    setUseBonusPromo(true);
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateOrderForm(orderForm);
    setOrderErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const record = await submitOrder({
        product,
        quantity,
        promoCode: isPromoActive && product.promo ? product.promo.keyword : '',
        customerName: orderForm.customerName,
        customerWhatsapp: orderForm.customerWhatsapp,
        customerCity: orderForm.customerCity,
        customerAddress: orderForm.customerAddress,
        paymentMethod: orderForm.paymentMethod,
        notes: orderForm.notes,
      });
      setCompletedOrder(record);
    } finally {
      setSubmitting(false);
    }
  };

  const confirmedWaUrl = completedOrder
    ? buildWhatsAppUrl(
        buildProductOrderMessage(product, completedOrder.quantity, {
          isBonusPromo: Boolean(completedOrder.promoCode),
          ownerName: siteConfig.ownerName,
          orderId: completedOrder.id,
          customerName: completedOrder.customerName,
          customerCity: completedOrder.customerCity,
          customerAddress: completedOrder.customerAddress,
          paymentMethod: completedOrder.paymentMethod,
        }),
        siteConfig.whatsappNumber,
      )
    : waUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1D3D]/65 p-3 backdrop-blur-xs sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F1E3A]">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6 dark:border-slate-700">
          <p className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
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
            <span>
              {t.modal.packLabel} {product.volumeLabel}
            </span>
            {product.yearNote && (
              <>
                <span aria-hidden="true"> · </span>
                <span>{product.yearNote}</span>
              </>
            )}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#102A56] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Gallery Left - always light studio pad so JPG bottles look crisp in dark mode */}
            <div className="min-w-0 lg:col-span-5">
              <div className="flex aspect-square items-center justify-center rounded-2xl bg-[#F3F5F8] p-6 dark:bg-slate-100">
                <img
                  src={resolveAssetPath(activeImage.src)}
                  alt={activeImage.alt}
                  className="max-h-72 w-auto object-contain mix-blend-multiply"
                  referrerPolicy="no-referrer"
                />
              </div>
              {activeImage.caption && (
                <p className="mt-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
                  {activeImage.caption}
                </p>
              )}
              {product.images.length > 1 && (
                <div className="mt-3 flex items-center justify-center gap-2">
                  {product.images.map((img, idx) => (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      aria-label={`Lihat gambar ${idx + 1}: ${img.alt}`}
                      className={`h-16 w-16 overflow-hidden rounded-lg border bg-[#F3F5F8] p-1.5 transition-colors dark:bg-slate-100 ${
                        idx === selectedImageIdx
                          ? 'border-[#102A56] ring-2 ring-[#D9272E]'
                          : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <img
                        src={resolveAssetPath(img.src)}
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full object-contain mix-blend-multiply"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Purchase Module Right */}
            <div className="flex min-w-0 flex-col lg:col-span-7">
              <h2
                id="pdp-modal-title"
                className="font-display text-2xl font-extrabold leading-tight text-[#102A56] sm:text-3xl dark:text-white"
              >
                {product.name}
              </h2>
              <p className="mt-1.5 text-sm font-semibold text-[#1769AA] dark:text-sky-400">
                {product.subtitle}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {product.description}
              </p>

              {/* Price display */}
              <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-slate-100 py-4 tabular-nums dark:border-slate-700">
                <span className="font-display text-3xl font-extrabold text-[#D9272E] dark:text-[#F87171]">
                  {formatRupiah(product.currentPrice)}
                </span>
                {product.normalPrice && (
                  <span className="text-base text-slate-400 line-through">
                    {formatRupiah(product.normalPrice)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="text-xs font-bold text-[#1769AA] dark:text-sky-400">
                    {t.modal.savePrefix} {formatRupiah(discount)}
                  </span>
                )}
              </div>

              {/* Lab snippet for Cetane Diesel 100 ml */}
              {product.lemigasTestNote && (
                <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-[#F3F5F8] p-3.5 text-center tabular-nums dark:bg-slate-800/80">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Torsi</p>
                    <p className="mt-0.5 font-display text-base font-extrabold text-[#102A56] dark:text-white">
                      {product.lemigasTestNote.torque}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Daya</p>
                    <p className="mt-0.5 font-display text-base font-extrabold text-[#102A56] dark:text-white">
                      {product.lemigasTestNote.power}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Opasitas</p>
                    <p className="mt-0.5 font-display text-base font-extrabold text-[#1769AA] dark:text-sky-400">
                      {product.lemigasTestNote.opacity}
                    </p>
                  </div>
                </div>
              )}

              {/* Promo callout for Motor 5ml */}
              {product.promo && (
                <div className="mt-4 flex flex-col gap-2 rounded-xl border border-[#D9272E]/25 bg-[#D9272E]/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-[#D9272E]/10">
                  <div>
                    <p className="text-sm font-bold text-[#D9272E] dark:text-[#F87171]">
                      {product.promo.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
                      {product.promo.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleBonusClick}
                    className="shrink-0 rounded-lg bg-[#102A56] px-3 py-2 text-xs font-bold text-white whitespace-nowrap transition-colors hover:bg-[#1769AA]"
                  >
                    {t.modal.select9Btn}
                  </button>
                </div>
              )}

              {/* Quantity stepper & subtotal */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-[#102A56] dark:text-slate-200">
                    {t.modal.qtyLabel}
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => {
                        const next = Math.max(1, quantity - 1);
                        setQuantity(next);
                        if (product.promo && next < product.promo.minQty) {
                          setUseBonusPromo(false);
                        }
                      }}
                      aria-label="Kurangi jumlah"
                      className="flex h-10 w-10 items-center justify-center text-[#102A56] hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span
                      data-testid="modal-qty-value"
                      className="min-w-10 text-center text-sm font-bold text-[#102A56] tabular-nums dark:text-white"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => prev + 1)}
                      aria-label="Tambah jumlah"
                      className="flex h-10 w-10 items-center justify-center text-[#102A56] hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="text-right tabular-nums">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.modal.subtotalLabel}
                  </p>
                  <p
                    data-testid="modal-subtotal-value"
                    className="font-display text-xl font-extrabold text-[#102A56] dark:text-white"
                  >
                    {formatRupiah(subtotal)}
                  </p>
                </div>
              </div>

              {/* Dual Action CTAs */}
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  data-testid="modal-direct-order-btn"
                  onClick={() => {
                    setActiveTab('order');
                    window.setTimeout(() => {
                      document.getElementById('modal-order-section')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest',
                      });
                    }, 50);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D9272E] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#B61C22]"
                >
                  <Database className="h-4 w-4 shrink-0" />
                  <span>{t.modal.directOrderBtn}</span>
                </button>
                <a
                  data-testid="modal-wa-cta"
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#102A56] bg-white px-4 py-3 text-sm font-bold text-[#102A56] transition-colors hover:bg-[#102A56] hover:text-white dark:border-slate-500 dark:bg-slate-800 dark:text-white dark:hover:bg-[#1769AA]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>
                    {t.modal.waOrderBtn}
                    {isPromoActive ? ' · Mau Bonus' : ''}
                  </span>
                </a>
              </div>

              <p className="mt-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
                {t.modal.connectedPrefix} {siteConfig.ownerRole}:{' '}
                <strong className="text-[#102A56] dark:text-white">
                  {siteConfig.ownerName}
                </strong>{' '}
                ({siteConfig.whatsappDisplay})
              </p>
            </div>
          </div>

          {/* Detailed Information & Order Tabs */}
          <div id="modal-order-section" className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-700">
            <div
              role="tablist"
              aria-label="Informasi detail produk"
              className="no-scrollbar flex gap-2 overflow-x-auto border-b border-slate-200 pb-3 dark:border-slate-700"
            >
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-lg px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition-colors sm:text-sm ${
                      active
                        ? 'bg-[#102A56] text-white dark:bg-[#D9272E]'
                        : 'bg-[#F3F5F8] text-slate-600 hover:text-[#102A56] dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="pt-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {activeTab === 'order' && (
                <div className="rounded-xl border border-slate-200 bg-[#F3F5F8] p-5 sm:p-6 dark:border-slate-700 dark:bg-slate-900/70">
                  {completedOrder ? (
                    <div data-testid="order-success-panel" className="space-y-4">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <div>
                          <h3 className="font-display text-lg font-bold text-[#102A56] dark:text-white">
                            {t.modal.orderSuccessTitle}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600 tabular-nums dark:text-slate-300">
                            {t.modal.orderIdLabel}: <strong>{completedOrder.id}</strong> ·{' '}
                            {formatRupiah(completedOrder.subtotal)} ({completedOrder.quantity} botol)
                          </p>
                          <p className="mt-1 text-xs font-medium text-[#1769AA] dark:text-sky-400">
                            {completedOrder.sheetSyncNote || t.agency.syncQueued}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <a
                          href={confirmedWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg bg-[#D9272E] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#B61C22] sm:text-sm"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>{t.modal.orderWaConfirm}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setCompletedOrder(null);
                            setOrderForm(EMPTY_ORDER_FORM);
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#102A56] dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                        >
                          {t.modal.newOrderBtn}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleOrderSubmit} noValidate className="space-y-4">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#102A56] dark:text-white">
                          {t.modal.orderFormTitle}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {t.modal.orderFormDesc}
                        </p>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="order-cust-name" className="block text-xs font-bold text-[#102A56] dark:text-slate-200">
                            {t.modal.custName} <span className="text-[#D9272E]">*</span>
                          </label>
                          <input
                            id="order-cust-name"
                            type="text"
                            value={orderForm.customerName}
                            onChange={(e) => {
                              setOrderForm({ ...orderForm, customerName: e.target.value });
                              if (orderErrors.customerName) setOrderErrors({ ...orderErrors, customerName: undefined });
                            }}
                            placeholder="Contoh: Budi Santoso"
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                          />
                          {orderErrors.customerName && (
                            <p className="mt-1 text-xs text-[#D9272E] dark:text-[#F87171]">
                              {orderErrors.customerName}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="order-cust-wa" className="block text-xs font-bold text-[#102A56] dark:text-slate-200">
                            {t.modal.custWa} <span className="text-[#D9272E]">*</span>
                          </label>
                          <input
                            id="order-cust-wa"
                            type="tel"
                            value={orderForm.customerWhatsapp}
                            onChange={(e) => {
                              setOrderForm({ ...orderForm, customerWhatsapp: e.target.value });
                              if (orderErrors.customerWhatsapp) setOrderErrors({ ...orderErrors, customerWhatsapp: undefined });
                            }}
                            placeholder="Contoh: 081234567890"
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm tabular-nums text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                          />
                          {orderErrors.customerWhatsapp && (
                            <p className="mt-1 text-xs text-[#D9272E] dark:text-[#F87171]">
                              {orderErrors.customerWhatsapp}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="order-cust-city" className="block text-xs font-bold text-[#102A56] dark:text-slate-200">
                            {t.modal.custCity} <span className="text-[#D9272E]">*</span>
                          </label>
                          <input
                            id="order-cust-city"
                            type="text"
                            value={orderForm.customerCity}
                            onChange={(e) => {
                              setOrderForm({ ...orderForm, customerCity: e.target.value });
                              if (orderErrors.customerCity) setOrderErrors({ ...orderErrors, customerCity: undefined });
                            }}
                            placeholder="Contoh: Surabaya"
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                          />
                          {orderErrors.customerCity && (
                            <p className="mt-1 text-xs text-[#D9272E] dark:text-[#F87171]">
                              {orderErrors.customerCity}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="order-pay-method" className="block text-xs font-bold text-[#102A56] dark:text-slate-200">
                            {t.modal.payMethod}
                          </label>
                          <select
                            id="order-pay-method"
                            value={orderForm.paymentMethod}
                            onChange={(e) => setOrderForm({ ...orderForm, paymentMethod: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                          >
                            <option value="Transfer Bank / Konfirmasi WA">Transfer Bank / Konfirmasi WA</option>
                            <option value="COD (Konfirmasi Admin)">COD (Konfirmasi Admin)</option>
                            <option value="QRIS / E-Wallet">QRIS / E-Wallet</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="order-cust-addr" className="block text-xs font-bold text-[#102A56] dark:text-slate-200">
                          {t.modal.custAddr} <span className="text-[#D9272E]">*</span>
                        </label>
                        <textarea
                          id="order-cust-addr"
                          rows={2}
                          value={orderForm.customerAddress}
                          onChange={(e) => {
                            setOrderForm({ ...orderForm, customerAddress: e.target.value });
                            if (orderErrors.customerAddress) setOrderErrors({ ...orderErrors, customerAddress: undefined });
                          }}
                          placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kode pos"
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                        />
                        {orderErrors.customerAddress && (
                          <p className="mt-1 text-xs text-[#D9272E] dark:text-[#F87171]">
                            {orderErrors.customerAddress}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="order-cust-notes" className="block text-xs font-bold text-[#102A56] dark:text-slate-200">
                          {t.modal.custNotes}
                        </label>
                        <input
                          id="order-cust-notes"
                          type="text"
                          value={orderForm.notes}
                          onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                          placeholder="Catatan ekspedisi / jenis kendaraan"
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#D9272E] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#B61C22] disabled:opacity-60 sm:w-auto"
                      >
                        <Database className="h-4 w-4" />
                        <span>
                          {submitting
                            ? t.modal.submittingBtn
                            : `${t.modal.submitOrderBtn} (${formatRupiah(subtotal)})`}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              )}

              {activeTab === 'benefits' && (
                <div className="space-y-4">
                  <ul className="space-y-2.5">
                    {product.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#D9272E] dark:text-[#F87171]"
                          aria-hidden="true"
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  {product.extraAdvantages.length > 0 && (
                    <div className="rounded-xl bg-[#F3F5F8] p-4 dark:bg-slate-800/80">
                      <p className="text-xs font-bold text-[#102A56] dark:text-white">
                        {t.modal.extraAdvantages}
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                        {product.extraAdvantages.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {product.closingNote && (
                    <p className="text-xs font-semibold text-[#1769AA] dark:text-sky-400">
                      {product.closingNote}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'usage' && (
                <div className="space-y-5">
                  <ol className="list-decimal space-y-2 pl-5">
                    {product.howToUse.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>

                  {product.dosingTable && (
                    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#F3F5F8] text-xs font-bold text-[#102A56] dark:bg-slate-800 dark:text-white">
                          <tr>
                            <th className="px-4 py-2.5">{t.modal.doseCol}</th>
                            <th className="px-4 py-2.5">{t.modal.fuelCol}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-700">
                          {product.dosingTable.map((row) => (
                            <tr key={`${row.dose}-${row.fuelVolume}`}>
                              <td className="px-4 py-2.5 font-bold text-[#102A56] dark:text-white">
                                {row.dose}
                              </td>
                              <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">
                                {row.fuelVolume}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {product.usageNote && (
                    <p className="rounded-xl bg-[#F3F5F8] p-4 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
                      {product.usageNote}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'compatibility' && (
                <div className="space-y-5">
                  {product.fuelLineParts && (
                    <div>
                      <p className="font-bold text-[#102A56] dark:text-white">
                        {t.modal.fuelLineTitle}
                      </p>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">
                        {product.fuelLineParts.join(' · ')}
                      </p>
                    </div>
                  )}

                  {product.compatibleVehicles && (
                    <div>
                      <p className="font-bold text-[#102A56] dark:text-white">
                        {t.modal.compatCarsTitle}
                      </p>
                      <div className="mt-2.5 grid gap-1.5 text-xs text-slate-700 sm:grid-cols-2 lg:grid-cols-3 dark:text-slate-200">
                        {product.compatibleVehicles.map((car) => (
                          <span key={car} className="rounded-md bg-[#F3F5F8] px-3 py-1.5 dark:bg-slate-800">
                            {car}
                          </span>
                        ))}
                        <span className="rounded-md bg-[#F3F5F8] px-3 py-1.5 font-medium text-[#1769AA] dark:bg-slate-800 dark:text-sky-400">
                          {t.modal.compatMore}
                        </span>
                      </div>
                    </div>
                  )}

                  {product.usageScope && (
                    <div>
                      <p className="font-bold text-[#102A56] dark:text-white">
                        {t.modal.usageScopeTitle}
                      </p>
                      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-600 dark:text-slate-300">
                        {product.usageScope.map((scope) => (
                          <li key={scope}>{scope}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-3 rounded-xl bg-[#F3F5F8] p-5 dark:bg-slate-800/80">
                  <div className="flex items-start gap-3">
                    <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#1769AA] dark:text-sky-400" aria-hidden="true" />
                    <div className="space-y-1.5">
                      <p className="font-bold text-[#102A56] dark:text-white">
                        {product.shipping.cutoff}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {product.shipping.days}
                      </p>
                      {product.shipping.receiptUpdate && (
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {product.shipping.receiptUpdate}
                        </p>
                      )}
                      {product.shipping.couriers && (
                        <p className="text-xs font-semibold text-[#102A56] dark:text-white">
                          Ekspedisi Pulau Jawa: {product.shipping.couriers.join(', ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <ul className="list-disc space-y-1 pl-8 text-xs text-slate-600 dark:text-slate-300">
                    {product.shipping.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <p className="mt-6 border-t border-slate-100 pt-4 text-[11px] leading-relaxed text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {siteConfig.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
