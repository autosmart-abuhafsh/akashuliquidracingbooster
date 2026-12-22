export interface OrderRecord {
  id: string;
  createdAt: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  promoCode?: string;
  customerName: string;
  customerWhatsapp: string;
  customerCity: string;
  customerAddress: string;
  paymentMethod: string;
  notes?: string;
  status: 'Baru' | 'Diproses' | 'Dikirim' | 'Selesai' | 'Batal';
  sheetSyncStatus: 'synced' | 'queued' | 'error';
  sheetSyncNote?: string;
}

export interface AgentRecord {
  id: string;
  createdAt: string;
  fullName: string;
  whatsapp: string;
  city: string;
  province: string;
  occupation: string;
  notes?: string;
  status: 'Baru' | 'Dihubungi' | 'Disetujui' | 'Ditolak';
  sheetSyncStatus: 'synced' | 'queued' | 'error';
  sheetSyncNote?: string;
}

export interface AppsScriptConfig {
  webAppUrl: string;
  spreadsheetName: string;
  lastTestedAt?: string;
  lastTestStatus?: 'ok' | 'error';
  lastTestMessage?: string;
  autoSyncOnOrder: boolean;
  autoSyncOnAgent: boolean;
}

export const DEFAULT_APPS_SCRIPT_CONFIG: AppsScriptConfig = {
  webAppUrl: '',
  spreadsheetName: 'AKASHU_Database_Orders',
  autoSyncOnOrder: true,
  autoSyncOnAgent: true,
};

export function isValidAppsScriptUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'script.google.com' ||
      host === 'script.googleusercontent.com'
    );
  } catch {
    return false;
  }
}

export function generateOrderId(date: Date = new Date()): string {
  const y = String(date.getFullYear()).slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AK-${y}${m}${d}-${rand}`;
}

export function generateAgentId(date: Date = new Date()): string {
  const y = String(date.getFullYear()).slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AG-${y}${m}${d}-${rand}`;
}

export function sanitizeSheetCell(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export interface SendPayloadResult {
  status: 'synced' | 'queued' | 'error';
  message: string;
}

export async function postToAppsScript(
  webAppUrl: string,
  action: 'create_order' | 'create_agent' | 'sync_products' | 'sync_settings' | 'ping',
  payload: Record<string, unknown>,
): Promise<SendPayloadResult> {
  const url = webAppUrl.trim();
  if (!url) {
    return {
      status: 'queued',
      message:
        'URL Google Apps Script belum diatur di Dashboard Admin. Data tersimpan aman di browser.',
    };
  }
  if (!isValidAppsScriptUrl(url)) {
    return {
      status: 'error',
      message: 'URL Apps Script harus menggunakan https://script.google.com/...',
    };
  }

  const body = JSON.stringify({
    action,
    timestamp: new Date().toISOString(),
    source: 'akashu-web-storefront',
    payload,
  });

  try {
    // Use text/plain to prevent CORS preflight OPTIONS failure on Apps Script Web Apps
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body,
      redirect: 'follow',
    });

    if (response.ok) {
      let detail = 'Terkirim ke Google Sheet melalui Apps Script.';
      try {
        const json = (await response.json()) as { ok?: boolean; message?: string };
        if (json && typeof json.message === 'string') {
          detail = json.message;
        }
        if (json && json.ok === false) {
          return { status: 'error', message: detail };
        }
      } catch {
        // Response accepted even if opaque or non-JSON
      }
      return { status: 'synced', message: detail };
    }

    return {
      status: 'error',
      message: `Server Apps Script merespons kode HTTP ${response.status}. Pastikan akses Web App diset "Anyone".`,
    };
  } catch {
    // Fallback with no-cors for strict browser environments
    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body,
      });
      return {
        status: 'synced',
        message: 'Permintaan telah dikirim ke Google Apps Script (mode kompatibilitas CORS). Silakan cek Google Sheet Anda.',
      };
    } catch {
      return {
        status: 'error',
        message: 'Gagal menghubungi URL Google Apps Script. Periksa koneksi internet dan izin deployment.',
      };
    }
  }
}

export const SETUP_GS_CODE = `/**
 * ============================================================
 * AKASHU Liquid Racing Booster - Database Setup Script
 * File: setup.gs
 * ------------------------------------------------------------
 * Cara Pakai:
 * 1. Buka Google Sheets baru (misal: AKASHU_Database_Orders).
 * 2. Klik menu Extensions -> Apps Script.
 * 3. Buat 2 file script: setup.gs dan code.gs.
 * 4. Tempel isi file ini ke setup.gs, simpan (Ctrl+S).
 * 5. Pilih fungsi "setupAkashuDatabase" lalu klik Run.
 * 6. Berikan izin akses Google Account saat diminta.
 * ============================================================
 */

function setupAkashuDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    ss = SpreadsheetApp.create('AKASHU_Database_Orders');
  }

  var schemas = [
    {
      name: 'Orders',
      color: '#D9272E',
      headers: [
        'Order ID',
        'Tanggal (ISO)',
        'Produk ID',
        'Nama Produk',
        'Harga Satuan',
        'Qty (Botol)',
        'Subtotal (IDR)',
        'Kode Promo',
        'Nama Pemesan',
        'No. WhatsApp',
        'Kota / Kab',
        'Alamat Lengkap',
        'Metode Pembayaran',
        'Catatan',
        'Status Pesanan',
        'Sumber'
      ],
      widths: [140, 175, 140, 260, 115, 90, 125, 110, 170, 145, 130, 240, 135, 190, 120, 120]
    },
    {
      name: 'Agents',
      color: '#1769AA',
      headers: [
        'Agent ID',
        'Tanggal (ISO)',
        'Nama Lengkap',
        'No. WhatsApp',
        'Kota / Kab',
        'Provinsi',
        'Jenis Usaha / Pekerjaan',
        'Catatan',
        'Status Kemitraan'
      ],
      widths: [140, 175, 180, 145, 130, 130, 210, 220, 130]
    },
    {
      name: 'Products',
      color: '#102A56',
      headers: [
        'Product ID',
        'Kategori',
        'Nama Produk',
        'Kemasan',
        'Harga Normal',
        'Harga Promo / Jual',
        'Badge / Tag',
        'Ringkasan',
        'Terakhir Diupdate'
      ],
      widths: [150, 95, 290, 95, 120, 135, 150, 320, 175]
    },
    {
      name: 'Settings',
      color: '#0B1D3D',
      headers: ['Key', 'Value', 'Terakhir Diupdate'],
      widths: [180, 420, 180]
    },
    {
      name: 'Logs',
      color: '#475569',
      headers: ['Timestamp', 'Action', 'Status', 'Detail'],
      widths: [180, 150, 100, 420]
    }
  ];

  schemas.forEach(function (schema) {
    var sheet = ss.getSheetByName(schema.name);
    if (!sheet) {
      sheet = ss.insertSheet(schema.name);
    }

    sheet.setTabColor(schema.color);

    var headerRange = sheet.getRange(1, 1, 1, schema.headers.length);
    if (sheet.getLastRow() === 0) {
      headerRange.setValues([schema.headers]);
    } else {
      headerRange.setValues([schema.headers]);
    }

    headerRange
      .setBackground(schema.color)
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setFontSize(10)
      .setHorizontalAlignment('left')
      .setVerticalAlignment('middle');

    sheet.setRowHeight(1, 32);
    sheet.setFrozenRows(1);

    schema.widths.forEach(function (w, idx) {
      sheet.setColumnWidth(idx + 1, w);
    });
  });

  // Inisialisasi default Settings jika kosong
  var settingsSheet = ss.getSheetByName('Settings');
  if (settingsSheet.getLastRow() < 2) {
    var now = new Date().toISOString();
    settingsSheet.getRange(2, 1, 5, 3).setValues([
      ['brandName', 'AKASHU', now],
      ['tagline', 'Jagonya Rawat Mesin Tanpa Bongkar!', now],
      ['ownerName', 'Akashu Abu Ayyub', now],
      ['whatsappDisplay', '081770406880', now],
      ['lemigasCode', 'LEMIGAS No.82/BLM7 1/PK/08', now]
    ]);
  }

  // Hapus sheet default kosong "Sheet1" jika sudah ada sheet AKASHU
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  // Simpan Spreadsheet ID ke Script Properties agar code.gs bisa langsung terhubung
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', ss.getId());

  var logsSheet = ss.getSheetByName('Logs');
  logsSheet.appendRow([new Date().toISOString(), 'SETUP', 'OK', 'Database AKASHU berhasil dibuat. ID: ' + ss.getId()]);

  Logger.log('SETUP SELESAI! Spreadsheet URL: ' + ss.getUrl());
}

/**
 * Fungsi opsional untuk mengecek ID Spreadsheet yang terhubung
 */
function cekKoneksiDatabase() {
  var id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  Logger.log('Terhubung ke: ' + ss.getName() + ' | URL: ' + ss.getUrl());
}
`;

export const CODE_GS_CODE = `/**
 * ============================================================
 * AKASHU Liquid Racing Booster - Server API Endpoint
 * File: code.gs
 * ------------------------------------------------------------
 * Cara Deploy Web App:
 * 1. Pastikan setupAkashuDatabase() di setup.gs sudah dijalankan.
 * 2. Klik Deploy -> New deployment.
 * 3. Pilih type: "Web app".
 * 4. Execute as: "Me".
 * 5. Who has access: "Anyone".
 * 6. Klik Deploy -> Salin Web App URL (akhiran /exec).
 * 7. Tempel URL tersebut di Dashboard Admin -> Database Apps Script.
 * ============================================================
 */

function getAkashuSpreadsheet_() {
  var propId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (propId) {
    try {
      return SpreadsheetApp.openById(propId);
    } catch (err) {
      // Fallback ke spreadsheet aktif
    }
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Mencegah formula injection di Google Sheets (=, +, -, @)
 */
function safeCell_(value) {
  var str = String(value === null || value === undefined ? '' : value)
    .replace(/\\r?\\n/g, ' ')
    .trim();
  if (/^[=+\\-@\\t\\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function writeLog_(ss, action, status, detail) {
  try {
    var sheet = ss.getSheetByName('Logs');
    if (sheet) {
      sheet.appendRow([new Date().toISOString(), safeCell_(action), safeCell_(status), safeCell_(detail)]);
    }
  } catch (e) {
    // Abaikan error log agar transaksi utama tetap berhasil
  }
}

/**
 * Endpoint GET - Cek status & baca daftar pesanan/agen
 * Contoh: ?action=status | ?action=orders | ?action=agents
 */
function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'status';
    var ss = getAkashuSpreadsheet_();

    if (action === 'status') {
      var ordersSheet = ss.getSheetByName('Orders');
      var agentsSheet = ss.getSheetByName('Agents');
      return jsonResponse_({
        ok: true,
        message: 'Server Database AKASHU aktif dan terhubung.',
        spreadsheetName: ss.getName(),
        totalOrders: ordersSheet ? Math.max(0, ordersSheet.getLastRow() - 1) : 0,
        totalAgents: agentsSheet ? Math.max(0, agentsSheet.getLastRow() - 1) : 0,
        timestamp: new Date().toISOString()
      });
    }

    if (action === 'orders') {
      var oSheet = ss.getSheetByName('Orders');
      var rows = oSheet && oSheet.getLastRow() > 1
        ? oSheet.getRange(2, 1, oSheet.getLastRow() - 1, 16).getValues()
        : [];
      return jsonResponse_({ ok: true, count: rows.length, data: rows });
    }

    if (action === 'agents') {
      var aSheet = ss.getSheetByName('Agents');
      var aRows = aSheet && aSheet.getLastRow() > 1
        ? aSheet.getRange(2, 1, aSheet.getLastRow() - 1, 9).getValues()
        : [];
      return jsonResponse_({ ok: true, count: aRows.length, data: aRows });
    }

    return jsonResponse_({ ok: false, message: 'Action GET tidak dikenali.' });
  } catch (err) {
    return jsonResponse_({ ok: false, message: 'Error server: ' + err.message });
  }
}

/**
 * Endpoint POST - Menerima pesanan produk, pendaftar agen & sinkronisasi admin
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var body = JSON.parse(raw);
    var action = String(body.action || 'create_order');
    var payload = body.payload || {};
    var ss = getAkashuSpreadsheet_();
    var now = new Date().toISOString();

    if (action === 'ping') {
      writeLog_(ss, 'PING', 'OK', 'Tes koneksi dari Dashboard Admin berhasil.');
      return jsonResponse_({
        ok: true,
        message: 'Koneksi Google Sheets "' + ss.getName() + '" berhasil!',
        timestamp: now
      });
    }

    if (action === 'create_order') {
      var ordersSheet = ss.getSheetByName('Orders');
      if (!ordersSheet) {
        return jsonResponse_({ ok: false, message: 'Sheet "Orders" tidak ditemukan. Jalankan setupAkashuDatabase() dulu.' });
      }

      var orderId = safeCell_(payload.id || ('AK-' + Date.now()));
      var row = [
        orderId,
        safeCell_(payload.createdAt || now),
        safeCell_(payload.productId || ''),
        safeCell_(payload.productName || ''),
        Number(payload.unitPrice) || 0,
        Number(payload.quantity) || 1,
        Number(payload.subtotal) || 0,
        safeCell_(payload.promoCode || ''),
        safeCell_(payload.customerName || ''),
        safeCell_(payload.customerWhatsapp || ''),
        safeCell_(payload.customerCity || ''),
        safeCell_(payload.customerAddress || ''),
        safeCell_(payload.paymentMethod || 'Transfer / Konfirmasi WA'),
        safeCell_(payload.notes || ''),
        safeCell_(payload.status || 'Baru'),
        safeCell_(body.source || 'akashu-web')
      ];

      ordersSheet.appendRow(row);
      writeLog_(ss, 'CREATE_ORDER', 'OK', orderId + ' - ' + safeCell_(payload.customerName) + ' (' + safeCell_(payload.productName) + ')');

      return jsonResponse_({
        ok: true,
        orderId: orderId,
        message: 'Pesanan ' + orderId + ' berhasil tersimpan di Google Sheets!'
      });
    }

    if (action === 'create_agent') {
      var agentsSheet = ss.getSheetByName('Agents');
      if (!agentsSheet) {
        return jsonResponse_({ ok: false, message: 'Sheet "Agents" tidak ditemukan. Jalankan setupAkashuDatabase() dulu.' });
      }

      var agentId = safeCell_(payload.id || ('AG-' + Date.now()));
      agentsSheet.appendRow([
        agentId,
        safeCell_(payload.createdAt || now),
        safeCell_(payload.fullName || ''),
        safeCell_(payload.whatsapp || ''),
        safeCell_(payload.city || ''),
        safeCell_(payload.province || ''),
        safeCell_(payload.occupation || ''),
        safeCell_(payload.notes || ''),
        safeCell_(payload.status || 'Baru')
      ]);
      writeLog_(ss, 'CREATE_AGENT', 'OK', agentId + ' - ' + safeCell_(payload.fullName));

      return jsonResponse_({
        ok: true,
        agentId: agentId,
        message: 'Pendaftaran agen ' + agentId + ' berhasil tersimpan di Google Sheets!'
      });
    }

    if (action === 'sync_products') {
      var prodSheet = ss.getSheetByName('Products');
      if (!prodSheet) {
        return jsonResponse_({ ok: false, message: 'Sheet "Products" tidak ditemukan.' });
      }
      var list = Array.isArray(payload.products) ? payload.products : [];
      if (prodSheet.getLastRow() > 1) {
        prodSheet.getRange(2, 1, prodSheet.getLastRow() - 1, 9).clearContent();
      }
      if (list.length > 0) {
        var values = list.map(function (p) {
          return [
            safeCell_(p.id),
            safeCell_(p.category),
            safeCell_(p.name),
            safeCell_(p.volumeLabel),
            Number(p.normalPrice) || '',
            Number(p.currentPrice) || 0,
            safeCell_(p.badgeText || ''),
            safeCell_(p.summary || ''),
            now
          ];
        });
        prodSheet.getRange(2, 1, values.length, 9).setValues(values);
      }
      writeLog_(ss, 'SYNC_PRODUCTS', 'OK', 'Tersinkron ' + list.length + ' produk.');
      return jsonResponse_({ ok: true, message: list.length + ' produk berhasil disinkronkan ke Google Sheets!' });
    }

    if (action === 'sync_settings') {
      var setSheet = ss.getSheetByName('Settings');
      if (!setSheet) {
        return jsonResponse_({ ok: false, message: 'Sheet "Settings" tidak ditemukan.' });
      }
      var settings = payload.settings || {};
      var entries = Object.keys(settings).map(function (k) {
        return [safeCell_(k), safeCell_(settings[k]), now];
      });
      if (setSheet.getLastRow() > 1) {
        setSheet.getRange(2, 1, setSheet.getLastRow() - 1, 3).clearContent();
      }
      if (entries.length > 0) {
        setSheet.getRange(2, 1, entries.length, 3).setValues(entries);
      }
      writeLog_(ss, 'SYNC_SETTINGS', 'OK', 'Pengaturan website diperbarui.');
      return jsonResponse_({ ok: true, message: 'Pengaturan situs berhasil disinkronkan ke Google Sheets!' });
    }

    return jsonResponse_({ ok: false, message: 'Action POST tidak dikenali: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, message: 'Gagal memproses data: ' + err.message });
  } finally {
    lock.releaseLock();
  }
}
`;
