import { SITE_CONFIG } from '../config/site';
import type { FuelCategory, ProductItem } from '../data/products';

export function formatRupiah(amount: number): string {
  return `Rp${new Intl.NumberFormat('id-ID').format(Math.round(amount))}`;
}

export function calculateDiscountAmount(
  normalPrice: number | null,
  currentPrice: number,
): number {
  if (normalPrice === null || normalPrice <= currentPrice) {
    return 0;
  }
  return normalPrice - currentPrice;
}

export function filterProductsByCategory(
  products: ProductItem[],
  category: 'all' | FuelCategory,
): ProductItem[] {
  if (category === 'all') {
    return products;
  }
  return products.filter((item) => item.category === category);
}

export function buildWhatsAppUrl(
  message: string,
  phone: string = SITE_CONFIG.whatsappNumber,
): string {
  const cleanPhone = phone.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildProductOrderMessage(
  product: ProductItem,
  quantity: number,
  options?: { isBonusPromo?: boolean; ownerName?: string; orderId?: string; customerName?: string; customerCity?: string; customerAddress?: string; paymentMethod?: string },
): string {
  const safeQty = Math.max(1, Math.floor(quantity));
  const subtotal = product.currentPrice * safeQty;
  const owner = options?.ownerName || SITE_CONFIG.ownerName;

  const lines = [
    `Halo Admin AKASHU (${owner}), saya tertarik untuk memesan:`,
    '',
  ];

  if (options?.orderId) {
    lines.push(`ID Pesanan: ${options.orderId}`);
  }

  lines.push(
    `Nama Produk: ${product.name}`,
    `Harga Satuan: ${formatRupiah(product.currentPrice)}`,
    `Jumlah: ${safeQty} botol`,
    `Estimasi Subtotal: ${formatRupiah(subtotal)}`,
  );

  if (options?.isBonusPromo && product.promo) {
    lines.push(`Kode Promo: ${product.promo.keyword}`);
  }

  if (options?.customerName) {
    lines.push(
      '',
      `Nama Pemesan: ${options.customerName}`,
      `Kota/Kab: ${options.customerCity || '-'}`,
      `Alamat: ${options.customerAddress || '-'}`,
      `Pembayaran: ${options.paymentMethod || 'Transfer / Konfirmasi WA'}`,
    );
  }

  lines.push('', 'Mohon informasi pemesanan dan pengirimannya.', '', 'Terima kasih.');
  return lines.join('\n');
}

export interface OrderFormData {
  customerName: string;
  customerWhatsapp: string;
  customerCity: string;
  customerAddress: string;
  paymentMethod: string;
  notes: string;
}

export interface OrderFormErrors {
  customerName?: string;
  customerWhatsapp?: string;
  customerCity?: string;
  customerAddress?: string;
}

export function validateOrderForm(data: OrderFormData): OrderFormErrors {
  const errors: OrderFormErrors = {};
  if (!data.customerName.trim() || data.customerName.trim().length < 2) {
    errors.customerName = 'Mohon isi nama pemesan minimal 2 karakter.';
  }
  const digits = data.customerWhatsapp.replace(/\D/g, '');
  if (!digits || digits.length < 9 || digits.length > 15) {
    errors.customerWhatsapp = 'Masukkan nomor WhatsApp aktif (9–15 digit).';
  }
  if (!data.customerCity.trim()) {
    errors.customerCity = 'Mohon isi Kota atau Kabupaten.';
  }
  if (!data.customerAddress.trim() || data.customerAddress.trim().length < 6) {
    errors.customerAddress = 'Mohon isi alamat lengkap pengiriman.';
  }
  return errors;
}

export interface AgentFormData {
  fullName: string;
  whatsapp: string;
  city: string;
  province: string;
  occupation: string;
  notes: string;
}

export interface AgentFormErrors {
  fullName?: string;
  whatsapp?: string;
  city?: string;
  province?: string;
  occupation?: string;
}

export function validateAgentForm(data: AgentFormData): AgentFormErrors {
  const errors: AgentFormErrors = {};

  if (!data.fullName.trim() || data.fullName.trim().length < 2) {
    errors.fullName = 'Mohon isi nama lengkap minimal 2 karakter.';
  }

  const digits = data.whatsapp.replace(/\D/g, '');
  if (!digits || digits.length < 9 || digits.length > 15) {
    errors.whatsapp = 'Mohon masukkan nomor WhatsApp aktif (9–15 digit).';
  }

  if (!data.city.trim()) {
    errors.city = 'Mohon isi Kota atau Kabupaten.';
  }

  if (!data.province.trim()) {
    errors.province = 'Mohon isi Provinsi.';
  }

  if (!data.occupation.trim()) {
    errors.occupation = 'Mohon isi jenis usaha atau pekerjaan saat ini.';
  }

  return errors;
}

export function buildAgentRegistrationMessage(
  data: AgentFormData,
  ownerName: string = SITE_CONFIG.ownerName,
  agentId?: string,
): string {
  const lines = [
    `Halo Admin AKASHU (${ownerName}), saya tertarik untuk mendaftar sebagai Agen / Mitra AKASHU.`,
    '',
  ];

  if (agentId) {
    lines.push(`ID Pendaftaran: ${agentId}`);
  }

  lines.push(
    `Nama Lengkap: ${data.fullName.trim()}`,
    `Nomor WhatsApp: ${data.whatsapp.trim()}`,
    `Kota/Kabupaten: ${data.city.trim()}`,
    `Provinsi: ${data.province.trim()}`,
    `Jenis Usaha/Pekerjaan: ${data.occupation.trim()}`,
  );

  if (data.notes.trim()) {
    lines.push(`Pesan Tambahan: ${data.notes.trim()}`);
  }

  lines.push('', 'Mohon informasi peluang kemitraan AKASHU selanjutnya. Terima kasih.');
  return lines.join('\n');
}

export type CalculatorFuelMode = 'bensin-motor' | 'bensin-mobil' | 'diesel';

export interface DosageResult {
  mode: CalculatorFuelMode;
  liters: number;
  amountLabel: string;
  formulaNote: string;
  recommendedProductId: string;
  recommendedProductLabel: string;
}

export function calculateFuelDosage(
  mode: CalculatorFuelMode,
  rawLiters: number,
): DosageResult {
  const liters = Number.isFinite(rawLiters) && rawLiters > 0 ? rawLiters : 0;

  if (mode === 'bensin-motor') {
    const drops = Math.round(liters * 5);
    return {
      mode,
      liters,
      amountLabel: `${drops} tetes`,
      formulaNote: 'Berdasarkan petunjuk kemasan: 5 tetes per 1 liter bensin.',
      recommendedProductId: 'octane-motor-5ml',
      recommendedProductLabel: 'AKASHU Octane Motor 5 ml (Rp10.000)',
    };
  }

  if (mode === 'bensin-mobil') {
    const ml = Math.round((liters / 30) * 10 * 10) / 10;
    const isTank40Safe = liters === 40;
    return {
      mode,
      liters,
      amountLabel: `${ml.toString().replace('.', ',')} ml`,
      formulaNote: isTank40Safe
        ? 'Sesuai tabel: 10 ml untuk 30 liter bensin. Untuk tangki penuh 40 liter, takaran 10 ml tetap dinyatakan aman.'
        : 'Berdasarkan tabel takaran Octane 100 ml: 10 ml per 30 liter bensin.',
      recommendedProductId: liters >= 90 ? 'octane-100ml' : 'octane-10ml',
      recommendedProductLabel:
        liters >= 90
          ? 'AKASHU Octane 100 ml (Rp150.000)'
          : 'AKASHU Octane 10 ml (Rp20.000)',
    };
  }

  const ml = Math.round((liters / 40) * 10 * 10) / 10;
  return {
    mode,
    liters,
    amountLabel: `${ml.toString().replace('.', ',')} ml`,
    formulaNote: 'Berdasarkan cara pakai Cetane Diesel: 10 ml per 40 liter solar.',
    recommendedProductId: liters >= 80 ? 'cetane-diesel-100ml' : 'cetane-diesel-10ml',
    recommendedProductLabel:
      liters >= 80
        ? 'AKASHU Cetane Diesel 100 ml (Rp170.000)'
        : 'AKASHU Cetane Diesel 10 ml (Rp23.000)',
  };
}
