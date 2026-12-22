export interface AdminCredentialHashes {
  idHash: string;
  pwHash: string;
  mfaHash: string;
  pinHash: string;
}

export const DEFAULT_CREDENTIAL_HASHES: AdminCredentialHashes = {
  idHash: 'fac1304953fe7a02605de29d94f77a9f411db3c701b82102e6f68374cf8a1d33',
  pwHash: '95657a26a7699e616cdce7a1adf88c28ac9aaec3ed98a36d8ad481da1a8e6d68',
  mfaHash: 'a23a175bf617f32288a31e5a279f691fa1007bf1f082d33b64da24610de3c220',
  pinHash: 'c1aa471d88c17f62be5e5fdc3afd53f867fb5d5e7fe510bd46d07a94fecb3d6b',
};

const HASH_PREFIX = 'akashu-v1';

export type CredentialField = 'id' | 'pw' | 'mfa' | 'pin';

export async function hashCredential(
  field: CredentialField,
  value: string,
): Promise<string> {
  const input = `${HASH_PREFIX}:${field}:${value}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyAdminCredentials(
  id: string,
  password: string,
  hashes: AdminCredentialHashes = DEFAULT_CREDENTIAL_HASHES,
): Promise<boolean> {
  const normalizedId = id.trim().toLowerCase();
  const [idDigest, pwDigest] = await Promise.all([
    hashCredential('id', normalizedId),
    hashCredential('pw', password),
  ]);
  const idMatch = constantTimeEquals(idDigest, hashes.idHash);
  const pwMatch = constantTimeEquals(pwDigest, hashes.pwHash);
  return idMatch && pwMatch;
}

export async function verifyMfaPassword(
  mfaPassword: string,
  hashes: AdminCredentialHashes = DEFAULT_CREDENTIAL_HASHES,
): Promise<boolean> {
  const mfaDigest = await hashCredential('mfa', mfaPassword.trim());
  return constantTimeEquals(mfaDigest, hashes.mfaHash);
}

export async function verifySecurityPin(
  pin: string,
  hashes: AdminCredentialHashes = DEFAULT_CREDENTIAL_HASHES,
): Promise<boolean> {
  const cleanPin = pin.replace(/\D/g, '');
  if (cleanPin.length !== 6) return false;
  const pinDigest = await hashCredential('pin', cleanPin);
  return constantTimeEquals(pinDigest, hashes.pinHash);
}

export async function buildUpdatedCredentialHashes(
  current: AdminCredentialHashes,
  updates: {
    newPassword?: string;
    newMfaPassword?: string;
    newPin?: string;
  },
): Promise<AdminCredentialHashes> {
  const next: AdminCredentialHashes = { ...current };
  if (updates.newPassword && updates.newPassword.trim().length >= 6) {
    next.pwHash = await hashCredential('pw', updates.newPassword.trim());
  }
  if (updates.newMfaPassword && updates.newMfaPassword.trim().length >= 4) {
    next.mfaHash = await hashCredential('mfa', updates.newMfaPassword.trim());
  }
  if (updates.newPin) {
    const cleanPin = updates.newPin.replace(/\D/g, '');
    if (cleanPin.length === 6) {
      next.pinHash = await hashCredential('pin', cleanPin);
    }
  }
  return next;
}

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 30_000;

export function getLockoutRemainingSeconds(lockedUntil: number | null, now: number): number {
  if (!lockedUntil || lockedUntil <= now) return 0;
  return Math.ceil((lockedUntil - now) / 1000);
}
