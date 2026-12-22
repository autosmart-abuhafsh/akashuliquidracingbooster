import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import {
  buildAgentRegistrationMessage,
  buildProductOrderMessage,
  buildWhatsAppUrl,
  calculateDiscountAmount,
  calculateFuelDosage,
  filterProductsByCategory,
  formatRupiah,
  validateAgentForm,
  validateOrderForm,
} from './akashu';
import {
  DEFAULT_APPS_SCRIPT_WEB_APP_URL,
  isValidAppsScriptUrl,
  mergeRecordsById,
  parseSheetAgentRows,
  parseSheetOrderRows,
  sanitizeSheetCell,
  SETUP_GS_CODE,
  CODE_GS_CODE,
} from './appsScriptTemplates';
import { resolveAssetPath } from './assets';
import {
  DEFAULT_CREDENTIAL_HASHES,
  buildUpdatedCredentialHashes,
  getLockoutRemainingSeconds,
  verifyAdminCredentials,
  verifyMfaPassword,
  verifySecurityPin,
} from './auth';

test('formatRupiah formats Indonesian currency without decimals', () => {
  assert.equal(formatRupiah(150000), 'Rp150.000');
  assert.equal(formatRupiah(23000), 'Rp23.000');
  assert.equal(formatRupiah(10000), 'Rp10.000');
});

test('calculateDiscountAmount computes savings accurately', () => {
  assert.equal(calculateDiscountAmount(170000, 150000), 20000);
  assert.equal(calculateDiscountAmount(200000, 170000), 30000);
  assert.equal(calculateDiscountAmount(null, 20000), 0);
  assert.equal(calculateDiscountAmount(20000, 25000), 0);
});

test('filterProductsByCategory preserves all 5 products and splits bensin/diesel correctly', () => {
  assert.equal(filterProductsByCategory(PRODUCTS, 'all').length, 5);
  assert.equal(filterProductsByCategory(PRODUCTS, 'bensin').length, 3);
  assert.equal(filterProductsByCategory(PRODUCTS, 'diesel').length, 2);
});

test('buildProductOrderMessage includes exact product, quantity, subtotal, and promo keyword', () => {
  const motorProduct = PRODUCTS.find((p) => p.id === 'octane-motor-5ml');
  assert.ok(motorProduct);
  const message = buildProductOrderMessage(motorProduct, 9, { isBonusPromo: true });
  assert.match(message, /Akashu Abu Ayyub/);
  assert.match(message, /AKASHU Liquid Racing Booster Octane Motor 5 ml/);
  assert.match(message, /Jumlah: 9 botol/);
  assert.match(message, /Rp90\.000/);
  assert.match(message, /Kode Promo: Mau Bonus/);

  const waUrl = buildWhatsAppUrl(message);
  assert.ok(waUrl.startsWith('https://wa.me/6281770406880?text='));
});

test('validateOrderForm rejects incomplete order details and accepts valid orders', () => {
  const bad = validateOrderForm({
    customerName: 'A',
    customerWhatsapp: '123',
    customerCity: '',
    customerAddress: 'Jl',
    paymentMethod: 'Transfer',
    notes: '',
  });
  assert.ok(bad.customerName);
  assert.ok(bad.customerWhatsapp);
  assert.ok(bad.customerCity);
  assert.ok(bad.customerAddress);

  const ok = validateOrderForm({
    customerName: 'Ahmad Fauzi',
    customerWhatsapp: '081234567890',
    customerCity: 'Bandung',
    customerAddress: 'Jl. Merdeka No. 10, Bandung Wetan',
    paymentMethod: 'Transfer Bank / Konfirmasi WA',
    notes: '',
  });
  assert.equal(Object.keys(ok).length, 0);
});

test('validateAgentForm catches missing or invalid inputs', () => {
  const errors = validateAgentForm({
    fullName: 'A',
    whatsapp: '123',
    city: '',
    province: ' ',
    occupation: '',
    notes: '',
  });
  assert.ok(errors.fullName);
  assert.ok(errors.whatsapp);
  assert.ok(errors.city);
  assert.ok(errors.province);
  assert.ok(errors.occupation);

  const validErrors = validateAgentForm({
    fullName: 'Budi Santoso',
    whatsapp: '081234567890',
    city: 'Surabaya',
    province: 'Jawa Timur',
    occupation: 'Pemilik Bengkel',
    notes: 'Ingin menjadi agen area Timur',
  });
  assert.equal(Object.keys(validErrors).length, 0);

  const msg = buildAgentRegistrationMessage({
    fullName: 'Budi Santoso',
    whatsapp: '081234567890',
    city: 'Surabaya',
    province: 'Jawa Timur',
    occupation: 'Pemilik Bengkel',
    notes: 'Ingin menjadi agen area Timur',
  });
  assert.match(msg, /Budi Santoso/);
  assert.match(msg, /Surabaya/);
  assert.match(msg, /Pemilik Bengkel/);
});

test('calculateFuelDosage computes exact formulas from product materials', () => {
  const motor = calculateFuelDosage('bensin-motor', 4);
  assert.equal(motor.amountLabel, '20 tetes');
  assert.equal(motor.recommendedProductId, 'octane-motor-5ml');

  const car = calculateFuelDosage('bensin-mobil', 30);
  assert.equal(car.amountLabel, '10 ml');

  const diesel = calculateFuelDosage('diesel', 60);
  assert.equal(diesel.amountLabel, '15 ml');
  assert.equal(diesel.recommendedProductId, 'cetane-diesel-10ml');

  const bigDiesel = calculateFuelDosage('diesel', 120);
  assert.equal(bigDiesel.amountLabel, '30 ml');
  assert.equal(bigDiesel.recommendedProductId, 'cetane-diesel-100ml');
});

test('resolveAssetPath produces relative paths compatible with Vercel and GitHub Pages', () => {
  assert.equal(
    resolveAssetPath('/assets/aistudio/1000101560_7de89640.jpg'),
    './assets/aistudio/1000101560_7de89640.jpg',
  );
  assert.equal(
    resolveAssetPath('https://example.com/a.jpg'),
    'https://example.com/a.jpg',
  );
});

test('Apps Script URL validator, cell sanitizer, and templates work correctly', () => {
  assert.equal(
    isValidAppsScriptUrl('https://script.google.com/macros/s/AKfycb123/exec'),
    true,
  );
  assert.equal(isValidAppsScriptUrl('http://evil.com/exec'), false);
  assert.equal(isValidAppsScriptUrl('javascript:alert(1)'), false);
  assert.equal(sanitizeSheetCell('=SUM(A1:A10)'), "'=SUM(A1:A10)");
  assert.equal(sanitizeSheetCell('+6281770406880'), "'+6281770406880");
  assert.equal(sanitizeSheetCell('Budi Santoso'), 'Budi Santoso');
  assert.ok(SETUP_GS_CODE.includes('setupAkashuDatabase'));
  assert.ok(CODE_GS_CODE.includes('doPost'));
  assert.ok(CODE_GS_CODE.includes('doGet'));
  assert.equal(isValidAppsScriptUrl(DEFAULT_APPS_SCRIPT_WEB_APP_URL), true);
  assert.ok(CODE_GS_CODE.includes('update_order_status'));
  assert.ok(CODE_GS_CODE.includes('update_agent_status'));
});

test('Sheet row parsers and cross-device merge preserve remote truth and unsynced local drafts', () => {
  const orders = parseSheetOrderRows([
    [
      'AK-261222-ABCD',
      '2026-12-22T10:00:00.000Z',
      'octane-100ml',
      'AKASHU Octane 100 ml',
      150000,
      2,
      300000,
      '',
      'Ahmad',
      '081234567890',
      'Bandung',
      'Jl. Merdeka 1',
      'Transfer Bank',
      '',
      'Diproses',
      'akashu-web',
    ],
  ]);
  assert.equal(orders.length, 1);
  assert.equal(orders[0].status, 'Diproses');
  assert.equal(orders[0].subtotal, 300000);
  assert.equal(orders[0].sheetSyncStatus, 'synced');

  const agents = parseSheetAgentRows([
    [
      'AG-261222-WXYZ',
      '2026-12-22T09:00:00.000Z',
      'Siti',
      '081298765432',
      'Surabaya',
      'Jawa Timur',
      'Bengkel',
      'Siap',
      'Dihubungi',
    ],
  ]);
  assert.equal(agents.length, 1);
  assert.equal(agents[0].status, 'Dihubungi');

  const merged = mergeRecordsById(orders, [
    { ...orders[0], id: 'AK-OLD-SYNCED', sheetSyncStatus: 'synced' },
    {
      ...orders[0],
      id: 'AK-NEW-LOCAL',
      createdAt: '2026-12-22T11:00:00.000Z',
      sheetSyncStatus: 'queued',
    },
  ]);
  assert.deepEqual(
    merged.map((m) => m.id),
    ['AK-NEW-LOCAL', 'AK-261222-ABCD'],
  );
});

test('Admin credentials, MFA security password, and 6-digit PIN verify properly', async () => {
  assert.equal(
    await verifyAdminCredentials('adminabuayyub', 'akashu2026', DEFAULT_CREDENTIAL_HASHES),
    true,
  );
  assert.equal(
    await verifyAdminCredentials('adminabuayyub', 'wrongpass', DEFAULT_CREDENTIAL_HASHES),
    false,
  );
  assert.equal(
    await verifyAdminCredentials('wrongid', 'akashu2026', DEFAULT_CREDENTIAL_HASHES),
    false,
  );
  assert.equal(await verifyMfaPassword('292802', DEFAULT_CREDENTIAL_HASHES), true);
  assert.equal(await verifyMfaPassword('111111', DEFAULT_CREDENTIAL_HASHES), false);
  assert.equal(await verifySecurityPin('292802', DEFAULT_CREDENTIAL_HASHES), true);
  assert.equal(await verifySecurityPin('123456', DEFAULT_CREDENTIAL_HASHES), false);

  const rotated = await buildUpdatedCredentialHashes(DEFAULT_CREDENTIAL_HASHES, {
    newPassword: 'newpassword99',
    newPin: '654321',
  });
  assert.equal(await verifyAdminCredentials('adminabuayyub', 'newpassword99', rotated), true);
  assert.equal(await verifySecurityPin('654321', rotated), true);
  assert.equal(getLockoutRemainingSeconds(10_000, 7_500), 3);
  assert.equal(getLockoutRemainingSeconds(5_000, 7_500), 0);
});
