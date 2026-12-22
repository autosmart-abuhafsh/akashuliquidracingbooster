import { useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  Shield,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { FuelCategory, ProductItem } from '../data/products';
import {
  CODE_GS_CODE,
  isValidAppsScriptUrl,
  postToAppsScript,
  SETUP_GS_CODE,
  type AgentRecord,
  type OrderRecord,
} from '../utils/appsScriptTemplates';
import { formatRupiah } from '../utils/akashu';
import { buildUpdatedCredentialHashes } from '../utils/auth';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'agents'
  | 'products'
  | 'settings'
  | 'database'
  | 'security';

function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function AdminDashboard() {
  const {
    adminDashboardOpen,
    closeAdminDashboard,
    isAdminAuthenticated,
    setAdminAuthenticated,
    siteConfig,
    updateSiteConfig,
    resetSiteConfig,
    products,
    updateProduct,
    addProduct,
    deleteProduct,
    resetProducts,
    orders,
    updateOrderStatus,
    deleteOrder,
    agents,
    updateAgentStatus,
    deleteAgent,
    appsScriptConfig,
    updateAppsScriptConfig,
    syncFromSheet,
    isSyncingSheet,
    lastSheetSyncAt,
    credHashes,
    updateCredHashes,
    resetCredHashes,
    lang,
  } = useAppContext();

  const isEn = lang === 'en';
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [scriptSubTab, setScriptSubTab] = useState<'setup' | 'code'>('setup');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // Local editable drafts
  const [siteDraft, setSiteDraft] = useState(siteConfig);
  const [urlDraft, setUrlDraft] = useState(appsScriptConfig.webAppUrl);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productDraft, setProductDraft] = useState<ProductItem | null>(null);

  // Security update state
  const [newPassword, setNewPassword] = useState('');
  const [newMfa, setNewMfa] = useState('');
  const [newPin, setNewPin] = useState('');

  if (!adminDashboardOpen || !isAdminAuthenticated) return null;

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4000);
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      notify(isEn ? 'Code copied to clipboard.' : 'Kode berhasil disalin.');
      window.setTimeout(() => setCopiedKey(null), 2500);
    } catch {
      notify(isEn ? 'Copy failed. Please select and copy manually.' : 'Gagal menyalin otomatis. Silakan blok & salin manual.', 'err');
    }
  };

  const handleLogout = () => {
    setAdminAuthenticated(false);
    closeAdminDashboard();
  };

  const handleManualSync = async () => {
    const res = await syncFromSheet();
    notify(res.message, res.ok ? 'ok' : 'err');
  };

  const handleSaveSiteConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteConfig(siteDraft);
    notify(
      isEn
        ? 'Website settings saved & synced to Google Sheets.'
        : 'Pengaturan website disimpan & dikirim ke Google Sheets.',
    );
  };

  const handleSyncSettings = async () => {
    setBusyAction('sync_settings');
    try {
      const res = await postToAppsScript(appsScriptConfig.webAppUrl, 'sync_settings', {
        settings: siteDraft,
      });
      notify(res.message, res.status === 'error' ? 'err' : 'ok');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSyncProducts = async () => {
    setBusyAction('sync_products');
    try {
      const res = await postToAppsScript(appsScriptConfig.webAppUrl, 'sync_products', {
        products,
      });
      notify(res.message, res.status === 'error' ? 'err' : 'ok');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveScriptUrl = () => {
    const trimmed = urlDraft.trim();
    if (trimmed && !isValidAppsScriptUrl(trimmed)) {
      notify(
        isEn
          ? 'URL must start with https://script.google.com/...'
          : 'URL harus berawalan https://script.google.com/...',
        'err',
      );
      return;
    }
    updateAppsScriptConfig({ webAppUrl: trimmed });
    notify(
      isEn
        ? 'Apps Script Web App URL saved.'
        : 'URL Web App Google Apps Script berhasil disimpan.',
    );
  };

  const handleTestScriptConnection = async () => {
    const trimmed = urlDraft.trim();
    if (!trimmed || !isValidAppsScriptUrl(trimmed)) {
      notify(
        isEn
          ? 'Enter a valid https://script.google.com/... Web App URL first.'
          : 'Masukkan URL Web App https://script.google.com/... yang valid terlebih dahulu.',
        'err',
      );
      return;
    }
    setBusyAction('ping');
    try {
      updateAppsScriptConfig({ webAppUrl: trimmed });
      const res = await postToAppsScript(trimmed, 'ping', { test: true });
      updateAppsScriptConfig({
        lastTestedAt: new Date().toISOString(),
        lastTestStatus: res.status === 'synced' ? 'ok' : 'error',
        lastTestMessage: res.message,
      });
      notify(res.message, res.status === 'error' ? 'err' : 'ok');
    } finally {
      setBusyAction(null);
    }
  };

  const startEditProduct = (p: ProductItem) => {
    setEditingProductId(p.id);
    setProductDraft({ ...p });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productDraft) return;
    if (!productDraft.name.trim() || productDraft.currentPrice <= 0) {
      notify(isEn ? 'Product name and valid price are required.' : 'Nama produk dan harga valid wajib diisi.', 'err');
      return;
    }
    updateProduct(productDraft.id, {
      ...productDraft,
      normalPrice:
        productDraft.normalPrice && productDraft.normalPrice > 0
          ? productDraft.normalPrice
          : null,
    });
    setEditingProductId(null);
    setProductDraft(null);
    notify(
      isEn
        ? 'Product updated & synced to Google Sheets.'
        : 'Produk diperbarui & dikirim ke Google Sheets.',
    );
  };

  const handleAddSampleProduct = () => {
    const newId = `akashu-custom-${Date.now().toString(36)}`;
    const newItem: ProductItem = {
      id: newId,
      slug: newId,
      name: isEn ? 'AKASHU New Variant 50 ml' : 'AKASHU Varian Baru 50 ml',
      shortName: isEn ? 'New Variant' : 'Varian Baru',
      category: 'bensin',
      fuelLabel: 'Bensin / Octane',
      vehicleTarget: 'Mobil & Motor Bensin',
      volumeLabel: '50 ml',
      volumeMl: 50,
      normalPrice: null,
      currentPrice: 75000,
      subtitle: isEn ? 'Customizable Product' : 'Kemasan Praktis',
      summary: isEn
        ? 'Edit this product description from Admin Dashboard.'
        : 'Ubah ringkasan produk ini dari Dashboard Admin.',
      description: isEn
        ? 'Custom AKASHU additive product added via Admin Dashboard.'
        : 'Produk AKASHU tambahan yang dibuat melalui Dashboard Admin.',
      images: [
        {
          src: '/assets/aistudio/1000101564_90345fdd.jpg',
          alt: 'Botol AKASHU Liquid Racing Booster',
        },
      ],
      highlights: ['Edit keunggulan di dashboard admin'],
      benefits: ['Membantu merawat mesin kendaraan.'],
      howToUse: ['Tuangkan sesuai takaran pada kemasan.'],
      extraAdvantages: [],
      shipping: {
        cutoff: 'Konfirmasi batas pengiriman via WhatsApp',
        days: 'Hubungi admin untuk jadwal kirim',
        notes: ['Tanyakan estimasi ongkir via WhatsApp admin.'],
      },
    };
    addProduct(newItem);
    startEditProduct(newItem);
    notify(isEn ? 'New product added. Edit details below.' : 'Produk baru ditambahkan. Silakan edit detailnya.');
  };

  const handleExportOrdersCsv = () => {
    const headers = [
      'Order ID',
      'Tanggal',
      'Produk',
      'Harga',
      'Qty',
      'Subtotal',
      'Nama',
      'WhatsApp',
      'Kota',
      'Alamat',
      'Pembayaran',
      'Status',
      'Sync Sheet',
    ];
    const rows = orders.map((o) => [
      o.id,
      o.createdAt,
      o.productName,
      o.unitPrice,
      o.quantity,
      o.subtotal,
      o.customerName,
      o.customerWhatsapp,
      o.customerCity,
      o.customerAddress,
      o.paymentMethod,
      o.status,
      o.sheetSyncStatus,
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
    downloadTextFile('akashu-orders.csv', csv, 'text/csv;charset=utf-8');
  };

  const handleExportAgentsCsv = () => {
    const headers = ['Agent ID', 'Tanggal', 'Nama', 'WhatsApp', 'Kota', 'Provinsi', 'Usaha', 'Status', 'Sync Sheet'];
    const rows = agents.map((a) => [
      a.id,
      a.createdAt,
      a.fullName,
      a.whatsapp,
      a.city,
      a.province,
      a.occupation,
      a.status,
      a.sheetSyncStatus,
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
    downloadTextFile('akashu-agents.csv', csv, 'text/csv;charset=utf-8');
  };

  const handleUpdateSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim() && !newMfa.trim() && !newPin.trim()) {
      notify(isEn ? 'Enter at least one field to update.' : 'Isi minimal satu kolom keamanan yang ingin diubah.', 'err');
      return;
    }
    if (newPassword && newPassword.trim().length < 6) {
      notify(isEn ? 'Password must be at least 6 characters.' : 'Password minimal 6 karakter.', 'err');
      return;
    }
    if (newPin && newPin.replace(/\D/g, '').length !== 6) {
      notify(isEn ? 'Security PIN must be exactly 6 digits.' : 'Kode PIN harus tepat 6 digit angka.', 'err');
      return;
    }
    const nextHashes = await buildUpdatedCredentialHashes(credHashes, {
      newPassword: newPassword || undefined,
      newMfaPassword: newMfa || undefined,
      newPin: newPin || undefined,
    });
    updateCredHashes(nextHashes);
    setNewPassword('');
    setNewMfa('');
    setNewPin('');
    notify(isEn ? 'Security credentials updated.' : 'Kredensial keamanan admin berhasil diperbarui.');
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: isEn ? 'Overview' : 'Ringkasan', icon: LayoutDashboard },
    { id: 'orders', label: isEn ? 'Orders' : 'Pesanan', icon: ShoppingBag, count: orders.length },
    { id: 'agents', label: isEn ? 'Agents' : 'Calon Agen', icon: Users, count: agents.length },
    { id: 'products', label: isEn ? 'Products' : 'Edit Produk', icon: Package, count: products.length },
    { id: 'settings', label: isEn ? 'Site Profile' : 'Edit Website', icon: Settings },
    { id: 'database', label: 'Apps Script DB', icon: Database },
    { id: 'security', label: isEn ? 'Security' : 'Keamanan MFA', icon: Shield },
  ];

  const totalRevenue = orders.reduce((sum, o) => sum + o.subtotal, 0);
  const syncedOrdersCount = orders.filter((o) => o.sheetSyncStatus === 'synced').length;

  return (
    <div
      data-testid="admin-dashboard"
      className="fixed inset-0 z-50 flex flex-col bg-slate-100 text-[#102A56] dark:bg-[#070E1C] dark:text-slate-100"
    >
      {/* Top Bar */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 dark:border-slate-800 dark:bg-[#0D1A33]">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D9272E] text-white">
            <LayoutDashboard className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-extrabold text-[#102A56] sm:text-base dark:text-white">
              {isEn ? 'AKASHU Admin Dashboard' : 'Dashboard Admin AKASHU'}
            </h2>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              adminabuayyub ·{' '}
              {appsScriptConfig.webAppUrl
                ? lastSheetSyncAt
                  ? isEn
                    ? `Live Sheet Sync · ${new Date(lastSheetSyncAt).toLocaleTimeString('id-ID')}`
                    : `Live Google Sheets · ${new Date(lastSheetSyncAt).toLocaleTimeString('id-ID')}`
                  : isEn
                    ? 'Google Sheets Connected'
                    : 'Google Sheets Terhubung'
                : isEn
                  ? 'Local Mode (Setup Apps Script)'
                  : 'Mode Lokal (Atur Apps Script)'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isSyncingSheet}
            onClick={handleManualSync}
            title={isEn ? 'Sync latest data from Google Sheets' : 'Tarik data terbaru dari Google Sheets'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncingSheet ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isEn ? 'Sync Sheet' : 'Sync Sheet'}</span>
          </button>
          <button
            type="button"
            onClick={closeAdminDashboard}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#102A56] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isEn ? 'View Site' : 'Lihat Web'}</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#102A56] px-3 py-2 text-xs font-bold text-white hover:bg-[#D9272E] dark:bg-[#D9272E] dark:hover:bg-[#B61C22]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isEn ? 'Logout' : 'Keluar'}</span>
          </button>
          <button
            type="button"
            onClick={closeAdminDashboard}
            aria-label={isEn ? 'Close dashboard' : 'Tutup dashboard'}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[60] rounded-xl px-4 py-3 text-xs font-bold text-white shadow-lg ${
            toast.type === 'err' ? 'bg-red-600' : 'bg-emerald-600'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Body Layout */}
      <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
        {/* Sidebar / Mobile Scroll Tabs */}
        <aside className="shrink-0 border-b border-slate-200 bg-white md:w-60 md:border-b-0 md:border-r dark:border-slate-800 dark:bg-[#0D1A33]">
          <nav className="no-scrollbar flex gap-1 overflow-x-auto p-2 md:flex-col md:p-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'settings') setSiteDraft(siteConfig);
                    if (item.id === 'database') setUrlDraft(appsScriptConfig.webAppUrl);
                  }}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-bold whitespace-nowrap transition-colors md:w-full md:text-sm ${
                    active
                      ? 'bg-[#102A56] text-white dark:bg-[#1769AA]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#102A56] dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span
                      className={`tabular-nums text-[11px] ${
                        active ? 'text-sky-200' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Panel */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-5xl space-y-6">
            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-extrabold text-[#102A56] dark:text-white">
                    {isEn ? 'Storefront Overview' : 'Ringkasan Toko AKASHU'}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {isEn
                      ? 'Manage catalog content, review orders, and connect your Google Sheets Apps Script database.'
                      : 'Kelola isi website, pantau pesanan masuk, dan hubungkan database Google Sheets via Apps Script.'}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1E3A]">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {isEn ? 'Total Orders' : 'Total Pesanan'}
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-[#102A56] tabular-nums dark:text-white">
                      {orders.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {syncedOrdersCount} {isEn ? 'synced to Sheets' : 'terkirim ke Sheet'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1E3A]">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {isEn ? 'Order Value' : 'Estimasi Nilai Order'}
                    </p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-[#D9272E] tabular-nums">
                      {formatRupiah(totalRevenue)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {isEn ? 'From recorded orders' : 'Dari pesanan tercatat'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1E3A]">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {isEn ? 'Agent Applicants' : 'Pendaftar Agen'}
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-[#1769AA] tabular-nums dark:text-sky-400">
                      {agents.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {isEn ? 'Saved in database' : 'Tercatat di database'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1E3A]">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {isEn ? 'Active Products' : 'Produk Aktif'}
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-[#102A56] tabular-nums dark:text-white">
                      {products.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {isEn ? 'Editable anytime' : 'Bisa diubah kapan saja'}
                    </p>
                  </div>
                </div>

                {/* Quick setup callout */}
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0F1E3A]">
                  <div>
                    <h4 className="font-display text-lg font-bold text-[#102A56] dark:text-white">
                      {isEn
                        ? 'Google Sheets Database (Apps Script)'
                        : 'Integrasi Database Google Sheets (Apps Script)'}
                    </h4>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {appsScriptConfig.webAppUrl
                        ? isEn
                          ? 'Your Web App URL is configured. New orders and agent signups sync automatically.'
                          : 'URL Web App sudah terpasang. Pesanan produk & pendaftar agen otomatis dikirim ke Google Sheets.'
                        : isEn
                          ? 'Copy setup.gs and code.gs to your Google Sheet, deploy as Web App, then paste the URL.'
                          : 'Salin file setup.gs dan code.gs ke Google Sheet Anda, deploy Web App, lalu tempel URL di tab Apps Script DB.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('database')}
                    className="shrink-0 rounded-lg bg-[#D9272E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#B61C22]"
                  >
                    {isEn ? 'Open Apps Script Setup' : 'Buka Pengaturan Apps Script'}
                  </button>
                </div>
              </div>
            )}

            {/* ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-[#102A56] dark:text-white">
                      {isEn ? 'Product Orders' : 'Daftar Pesanan Produk'}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {isEn
                        ? 'Orders submitted from product detail forms.'
                        : 'Pesanan yang dikirim melalui formulir pemesanan di website.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isSyncingSheet}
                      onClick={handleManualSync}
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isSyncingSheet ? 'animate-spin' : ''}`} />
                      <span>{isEn ? 'Refresh from Sheet' : 'Segarkan dari Sheet'}</span>
                    </button>
                    {orders.length > 0 && (
                      <button
                        type="button"
                        onClick={handleExportOrdersCsv}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#102A56] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      >
                        <Download className="h-4 w-4" />
                        <span>Export CSV</span>
                      </button>
                    )}
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0F1E3A] dark:text-slate-400">
                    {isEn
                      ? 'No direct orders recorded yet. Submit a test order from any product detail modal.'
                      : 'Belum ada pesanan langsung tercatat. Pesanan yang masuk dari tombol "Pesan Langsung" di produk akan tampil di sini.'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order: OrderRecord) => (
                      <div
                        key={order.id}
                        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1E3A]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                              {order.id} · {new Date(order.createdAt).toLocaleString('id-ID')} ·{' '}
                              <span
                                className={
                                  order.sheetSyncStatus === 'synced'
                                    ? 'font-bold text-emerald-600 dark:text-emerald-400'
                                    : order.sheetSyncStatus === 'error'
                                      ? 'font-bold text-red-600 dark:text-red-400'
                                      : 'font-bold text-amber-600 dark:text-amber-400'
                                }
                              >
                                {order.sheetSyncStatus === 'synced'
                                  ? 'Sheet: Terkirim'
                                  : order.sheetSyncStatus === 'error'
                                    ? 'Sheet: Gagal'
                                    : 'Sheet: Menunggu URL'}
                              </span>
                            </p>
                            <h4 className="mt-1 font-display text-base font-bold text-[#102A56] dark:text-white">
                              {order.productName} × {order.quantity}
                            </h4>
                            <p className="mt-0.5 text-sm font-bold text-[#D9272E] tabular-nums">
                              {formatRupiah(order.subtotal)}
                              {order.promoCode ? ` · Promo: ${order.promoCode}` : ''}
                            </p>
                            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                              <strong>{order.customerName}</strong> ({order.customerWhatsapp}) — {order.customerCity}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {order.customerAddress} · {order.paymentMethod}
                            </p>
                            {order.notes && (
                              <p className="mt-1 text-xs italic text-slate-500 dark:text-slate-400">
                                Catatan: {order.notes}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Status pesanan ${order.id}`}
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(order.id, e.target.value as OrderRecord['status'])
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                            >
                              {(['Baru', 'Diproses', 'Dikirim', 'Selesai', 'Batal'] as const).map(
                                (st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ),
                              )}
                            </select>
                            <button
                              type="button"
                              onClick={() => deleteOrder(order.id)}
                              aria-label={`Hapus pesanan ${order.id}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 dark:hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* AGENTS */}
            {activeTab === 'agents' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-[#102A56] dark:text-white">
                      {isEn ? 'Agent Registrations' : 'Pendaftar Agen / Mitra'}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {isEn
                        ? 'Submitted from the agency registration section.'
                        : 'Data calon agen yang masuk melalui formulir Daftar Agen.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isSyncingSheet}
                      onClick={handleManualSync}
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isSyncingSheet ? 'animate-spin' : ''}`} />
                      <span>{isEn ? 'Refresh from Sheet' : 'Segarkan dari Sheet'}</span>
                    </button>
                    {agents.length > 0 && (
                      <button
                        type="button"
                        onClick={handleExportAgentsCsv}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#102A56] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      >
                        <Download className="h-4 w-4" />
                        <span>Export CSV</span>
                      </button>
                    )}
                  </div>
                </div>

                {agents.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0F1E3A] dark:text-slate-400">
                    {isEn
                      ? 'No agent registrations yet.'
                      : 'Belum ada pendaftaran agen masuk.'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {agents.map((ag: AgentRecord) => (
                      <div
                        key={ag.id}
                        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0F1E3A]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                              {ag.id} · {new Date(ag.createdAt).toLocaleString('id-ID')} ·{' '}
                              <span
                                className={
                                  ag.sheetSyncStatus === 'synced'
                                    ? 'font-bold text-emerald-600 dark:text-emerald-400'
                                    : 'font-bold text-amber-600 dark:text-amber-400'
                                }
                              >
                                {ag.sheetSyncStatus === 'synced' ? 'Sheet: Terkirim' : 'Sheet: Lokal'}
                              </span>
                            </p>
                            <h4 className="mt-1 font-display text-base font-bold text-[#102A56] dark:text-white">
                              {ag.fullName}
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              WA: {ag.whatsapp} · {ag.city}, {ag.province}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {ag.occupation}
                              {ag.notes ? ` — ${ag.notes}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Status agen ${ag.id}`}
                              value={ag.status}
                              onChange={(e) =>
                                updateAgentStatus(ag.id, e.target.value as AgentRecord['status'])
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                            >
                              {(['Baru', 'Dihubungi', 'Disetujui', 'Ditolak'] as const).map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => deleteAgent(ag.id)}
                              aria-label={`Hapus agen ${ag.id}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 dark:border-slate-700 dark:text-slate-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PRODUCTS EDITOR */}
            {activeTab === 'products' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-[#102A56] dark:text-white">
                      {isEn ? 'Edit Products Catalog' : 'Edit Katalog Produk'}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {isEn
                        ? 'Changes update the storefront immediately and can be synced to Google Sheets.'
                        : 'Perubahan langsung tampil di halaman utama & dapat disinkronkan ke Google Sheets.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleAddSampleProduct}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#102A56] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1769AA]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>{isEn ? 'Add Product' : 'Tambah Produk'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyAction === 'sync_products'}
                      onClick={handleSyncProducts}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9272E] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B61C22] disabled:opacity-50"
                    >
                      <RefreshCw className={`h-4 w-4 ${busyAction === 'sync_products' ? 'animate-spin' : ''}`} />
                      <span>{isEn ? 'Sync to Sheet' : 'Sinkron ke Sheet'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetProducts();
                        setEditingProductId(null);
                        setProductDraft(null);
                        notify(isEn ? 'Catalog reset to defaults.' : 'Katalog dikembalikan ke data awal.');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                {productDraft && editingProductId && (
                  <form
                    onSubmit={handleSaveProduct}
                    className="space-y-4 rounded-xl border-2 border-[#1769AA] bg-white p-5 sm:p-6 dark:bg-[#0F1E3A]"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-display text-lg font-bold text-[#102A56] dark:text-white">
                        {isEn ? 'Editing:' : 'Mengedit:'} {productDraft.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProductId(null);
                          setProductDraft(null);
                        }}
                        className="text-xs font-semibold text-slate-500 hover:text-[#D9272E]"
                      >
                        {isEn ? 'Cancel' : 'Batal'}
                      </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                          {isEn ? 'Product Name' : 'Nama Produk'}
                        </label>
                        <input
                          type="text"
                          value={productDraft.name}
                          onChange={(e) => setProductDraft({ ...productDraft, name: e.target.value })}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                          {isEn ? 'Category' : 'Kategori'}
                        </label>
                        <select
                          value={productDraft.category}
                          onChange={(e) =>
                            setProductDraft({
                              ...productDraft,
                              category: e.target.value as FuelCategory,
                              fuelLabel:
                                e.target.value === 'diesel' ? 'Diesel / Bio Solar' : 'Bensin / Octane',
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                        >
                          <option value="bensin">Bensin / Octane</option>
                          <option value="diesel">Diesel / Solar</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                          {isEn ? 'Selling Price (IDR)' : 'Harga Jual / Promo (Rp)'}
                        </label>
                        <input
                          type="number"
                          value={productDraft.currentPrice}
                          onChange={(e) =>
                            setProductDraft({
                              ...productDraft,
                              currentPrice: Number(e.target.value) || 0,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                          {isEn ? 'Normal / Strikethrough Price (optional)' : 'Harga Normal Coret (opsional)'}
                        </label>
                        <input
                          type="number"
                          value={productDraft.normalPrice ?? ''}
                          onChange={(e) =>
                            setProductDraft({
                              ...productDraft,
                              normalPrice: e.target.value ? Number(e.target.value) : null,
                            })
                          }
                          placeholder="Kosongkan jika tidak ada diskon"
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                          {isEn ? 'Badge / Promo Label' : 'Label Promo / Badge'}
                        </label>
                        <input
                          type="text"
                          value={productDraft.badgeText ?? ''}
                          onChange={(e) =>
                            setProductDraft({ ...productDraft, badgeText: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                          {isEn ? 'Pack Volume' : 'Ukuran Kemasan'}
                        </label>
                        <input
                          type="text"
                          value={productDraft.volumeLabel}
                          onChange={(e) =>
                            setProductDraft({ ...productDraft, volumeLabel: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        {isEn ? 'Short Subtitle' : 'Subjudul Singkat'}
                      </label>
                      <input
                        type="text"
                        value={productDraft.subtitle}
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, subtitle: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        {isEn ? 'Card Summary' : 'Ringkasan Kartu Produk'}
                      </label>
                      <textarea
                        rows={2}
                        value={productDraft.summary}
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, summary: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                        {isEn ? 'Full Description' : 'Deskripsi Lengkap'}
                      </label>
                      <textarea
                        rows={3}
                        value={productDraft.description}
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, description: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#102A56] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1769AA] dark:bg-[#D9272E]"
                    >
                      <Save className="h-4 w-4" />
                      <span>{isEn ? 'Save Product Changes' : 'Simpan Perubahan Produk'}</span>
                    </button>
                  </form>
                )}

                <div className="grid gap-3">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0F1E3A]"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {p.fuelLabel} · {p.volumeLabel}
                          {p.badgeText ? ` · ${p.badgeText}` : ''}
                        </p>
                        <h4 className="truncate font-display text-base font-bold text-[#102A56] dark:text-white">
                          {p.name}
                        </h4>
                        <p className="text-sm font-bold text-[#D9272E] tabular-nums">
                          {formatRupiah(p.currentPrice)}
                          {p.normalPrice ? (
                            <span className="ml-2 text-xs font-normal text-slate-400 line-through">
                              {formatRupiah(p.normalPrice)}
                            </span>
                          ) : null}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditProduct(p)}
                          className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-bold text-[#102A56] hover:bg-slate-50 dark:border-slate-600 dark:text-white dark:hover:bg-slate-800"
                        >
                          Edit
                        </button>
                        {products.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(p.id);
                              notify(isEn ? 'Product removed.' : 'Produk dihapus.');
                            }}
                            aria-label={`Hapus ${p.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 dark:border-slate-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SITE PROFILE SETTINGS */}
            {activeTab === 'settings' && (
              <form
                onSubmit={handleSaveSiteConfig}
                className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F1E3A]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-[#102A56] dark:text-white">
                      {isEn ? 'Website Identity & Contact' : 'Edit Profil & Kontak Website'}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {isEn
                        ? 'Update brand info, owner WhatsApp, LEMIGAS code, and YouTube tutorial link.'
                        : 'Ubah info brand, nomor WhatsApp admin, nomor uji LEMIGAS, dan link video tutorial.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetSiteConfig();
                      setSiteDraft(siteConfig);
                      notify(isEn ? 'Website profile reset to defaults.' : 'Profil website dikembalikan ke default.');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      {isEn ? 'Brand Name' : 'Nama Brand'}
                    </label>
                    <input
                      type="text"
                      value={siteDraft.brandName}
                      onChange={(e) => setSiteDraft({ ...siteDraft, brandName: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      Tagline
                    </label>
                    <input
                      type="text"
                      value={siteDraft.tagline}
                      onChange={(e) => setSiteDraft({ ...siteDraft, tagline: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      {isEn ? 'Owner / Distributor Name' : 'Nama Owner / Distributor'}
                    </label>
                    <input
                      type="text"
                      value={siteDraft.ownerName}
                      onChange={(e) => setSiteDraft({ ...siteDraft, ownerName: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      {isEn ? 'Role Title' : 'Jabatan / Peran'}
                    </label>
                    <input
                      type="text"
                      value={siteDraft.ownerRole}
                      onChange={(e) => setSiteDraft({ ...siteDraft, ownerRole: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      {isEn ? 'WhatsApp Display (e.g. 0817...)' : 'Tampilan Nomor WhatsApp'}
                    </label>
                    <input
                      type="text"
                      value={siteDraft.whatsappDisplay}
                      onChange={(e) => setSiteDraft({ ...siteDraft, whatsappDisplay: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      {isEn ? 'WhatsApp International (628...)' : 'Nomor WA Internasional (628...)'}
                    </label>
                    <input
                      type="text"
                      value={siteDraft.whatsappNumber}
                      onChange={(e) => setSiteDraft({ ...siteDraft, whatsappNumber: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      {isEn ? 'LEMIGAS Code' : 'Nomor Uji LEMIGAS'}
                    </label>
                    <input
                      type="text"
                      value={siteDraft.lemigasCode}
                      onChange={(e) => setSiteDraft({ ...siteDraft, lemigasCode: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      {isEn ? 'Brand Acronym' : 'Kepanjangan Brand'}
                    </label>
                    <input
                      type="text"
                      value={siteDraft.brandAcronym}
                      onChange={(e) => setSiteDraft({ ...siteDraft, brandAcronym: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    Disclaimer
                  </label>
                  <textarea
                    rows={3}
                    value={siteDraft.disclaimer}
                    onChange={(e) => setSiteDraft({ ...siteDraft, disclaimer: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#102A56] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1769AA] dark:bg-[#D9272E]"
                  >
                    <Save className="h-4 w-4" />
                    <span>{isEn ? 'Save Website Settings' : 'Simpan Pengaturan Website'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyAction === 'sync_settings'}
                    onClick={handleSyncSettings}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-bold text-[#102A56] hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                  >
                    <RefreshCw className={`h-4 w-4 ${busyAction === 'sync_settings' ? 'animate-spin' : ''}`} />
                    <span>{isEn ? 'Sync to Sheet' : 'Sinkron ke Google Sheet'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* APPS SCRIPT DATABASE TAB */}
            {activeTab === 'database' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-extrabold text-[#102A56] dark:text-white">
                    {isEn ? 'Google Apps Script Database' : 'Pengaturan Database Google Apps Script'}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {isEn
                      ? 'Connect your Google Sheet using setup.gs and code.gs so every order and agent signup saves automatically.'
                      : 'Hubungkan website dengan Google Sheets menggunakan 2 file script (setup.gs dan code.gs). Setiap pesanan produk langsung masuk ke Google Sheet Anda.'}
                  </p>
                </div>

                {/* Web App URL Configuration */}
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F1E3A]">
                  <div>
                    <label
                      htmlFor="apps-script-url-input"
                      className="block text-sm font-bold text-[#102A56] dark:text-white"
                    >
                      Google Apps Script Web App URL (akhiran /exec)
                    </label>
                    <input
                      id="apps-script-url-input"
                      type="url"
                      value={urlDraft}
                      onChange={(e) => setUrlDraft(e.target.value)}
                      placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="flex flex-wrap gap-5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={appsScriptConfig.autoSyncOnOrder}
                        onChange={(e) =>
                          updateAppsScriptConfig({ autoSyncOnOrder: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#D9272E]"
                      />
                      <span>{isEn ? 'Auto-send new orders' : 'Kirim otomatis pesanan produk'}</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={appsScriptConfig.autoSyncOnAgent}
                        onChange={(e) =>
                          updateAppsScriptConfig({ autoSyncOnAgent: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#D9272E]"
                      />
                      <span>{isEn ? 'Auto-send agent registrations' : 'Kirim otomatis pendaftar agen'}</span>
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleSaveScriptUrl}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#102A56] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1769AA] sm:text-sm"
                    >
                      <Save className="h-4 w-4" />
                      <span>{isEn ? 'Save URL' : 'Simpan URL'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyAction === 'ping'}
                      onClick={handleTestScriptConnection}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#D9272E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#B61C22] disabled:opacity-50 sm:text-sm"
                    >
                      <RefreshCw className={`h-4 w-4 ${busyAction === 'ping' ? 'animate-spin' : ''}`} />
                      <span>{isEn ? 'Test Connection' : 'Tes Koneksi Sheet'}</span>
                    </button>
                  </div>

                  {appsScriptConfig.lastTestMessage && (
                    <p
                      className={`text-xs font-semibold ${
                        appsScriptConfig.lastTestStatus === 'ok'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {appsScriptConfig.lastTestMessage}
                    </p>
                  )}
                </div>

                {/* Guide */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:border-slate-800 dark:bg-[#0F1E3A] dark:text-slate-300">
                  <p className="font-bold text-[#102A56] dark:text-white">
                    {isEn ? 'Deployment Steps:' : 'Langkah Integrasi ke Google Sheets:'}
                  </p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5">
                    <li>
                      {isEn
                        ? 'Create a new Google Sheet, open Extensions → Apps Script.'
                        : 'Buat Google Sheet baru, lalu buka menu Extensions → Apps Script.'}
                    </li>
                    <li>
                      {isEn
                        ? 'Create two script files: setup.gs and code.gs. Paste the code from the tabs below.'
                        : 'Buat 2 file script bernama setup.gs dan code.gs, lalu salin masing-masing kode di bawah.'}
                    </li>
                    <li>
                      {isEn
                        ? 'Open setup.gs and run the function setupAkashuDatabase() once to create all sheets.'
                        : 'Buka setup.gs lalu jalankan fungsi setupAkashuDatabase() untuk membuat sheet Orders, Agents, Products, Settings, Logs.'}
                    </li>
                    <li>
                      {isEn
                        ? 'Click Deploy → New deployment → Web app → Execute as Me → Who has access: Anyone.'
                        : 'Klik Deploy → New deployment → pilih Web app → Execute as: Me → Who has access: Anyone.'}
                    </li>
                    <li>
                      {isEn
                        ? 'Copy the generated /exec URL and paste it above, then click Save URL and Test Connection.'
                        : 'Salin URL Web App (/exec), tempel di kolom atas, klik Simpan URL & Tes Koneksi Sheet.'}
                    </li>
                  </ol>
                </div>

                {/* Two Script Files Viewer: setup.gs and code.gs */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F1E3A]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-800">
                      <button
                        type="button"
                        onClick={() => setScriptSubTab('setup')}
                        className={`rounded-md px-3.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                          scriptSubTab === 'setup'
                            ? 'bg-white text-[#102A56] shadow-xs dark:bg-[#1769AA] dark:text-white'
                            : 'text-slate-600 hover:text-[#102A56] dark:text-slate-300'
                        }`}
                      >
                        setup.gs
                      </button>
                      <button
                        type="button"
                        onClick={() => setScriptSubTab('code')}
                        className={`rounded-md px-3.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                          scriptSubTab === 'code'
                            ? 'bg-white text-[#102A56] shadow-xs dark:bg-[#1769AA] dark:text-white'
                            : 'text-slate-600 hover:text-[#102A56] dark:text-slate-300'
                        }`}
                      >
                        code.gs
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            scriptSubTab,
                            scriptSubTab === 'setup' ? SETUP_GS_CODE : CODE_GS_CODE,
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#102A56] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1769AA]"
                      >
                        {copiedKey === scriptSubTab ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {copiedKey === scriptSubTab
                            ? isEn
                              ? 'Copied'
                              : 'Tersalin'
                            : isEn
                              ? `Copy ${scriptSubTab}.gs`
                              : `Salin ${scriptSubTab}.gs`}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            `${scriptSubTab}.gs`,
                            scriptSubTab === 'setup' ? SETUP_GS_CODE : CODE_GS_CODE,
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#102A56] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>

                  <pre className="max-h-[420px] overflow-auto bg-[#0B1528] p-4 font-mono text-xs leading-relaxed text-slate-200">
                    <code>{scriptSubTab === 'setup' ? SETUP_GS_CODE : CODE_GS_CODE}</code>
                  </pre>
                </div>
              </div>
            )}

            {/* SECURITY TAB */}
            {activeTab === 'security' && (
              <form
                onSubmit={handleUpdateSecurity}
                className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F1E3A]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-[#102A56] dark:text-white">
                      {isEn ? 'Admin Security & MFA' : 'Pengaturan Keamanan MFA & PIN'}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {isEn
                        ? 'Credentials are verified via SHA-256 hash. Leave blank to keep current values.'
                        : 'Kredensial diverifikasi menggunakan hash SHA-256. Kosongkan kolom jika tidak ingin diubah.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetCredHashes();
                      notify(isEn ? 'Credentials reset to defaults.' : 'Password, MFA & PIN dikembalikan ke setelan awal.');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{isEn ? 'Reset Defaults' : 'Reset Bawaan'}</span>
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      {isEn ? 'New Login Password' : 'Password Login Baru'}
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 6 karakter"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      {isEn ? 'New MFA Password' : 'MFA Security Password Baru'}
                    </label>
                    <input
                      type="password"
                      value={newMfa}
                      onChange={(e) => setNewMfa(e.target.value)}
                      placeholder="Min 4 karakter"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                      {isEn ? 'New 6-Digit PIN' : 'Kode PIN Baru (6 Digit)'}
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="6 digit angka"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-[#102A56] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#102A56] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1769AA] dark:bg-[#D9272E]"
                >
                  <Shield className="h-4 w-4" />
                  <span>{isEn ? 'Update Security' : 'Simpan Keamanan Baru'}</span>
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
