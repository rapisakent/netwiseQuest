export type OtpMode = 'signup' | 'login';

export const OTP_EXPIRY_MS = 10 * 60 * 1000;
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;

export function normalizeEmail(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

export function isValidEmail(raw: string): boolean {
  const email = raw.trim();
  if (!email || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email);
}

export function isValidSixDigitCode(raw: string): boolean {
  return /^\d{6}$/.test(raw.trim());
}

export function formatCountdownMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getResendCooldownRemainingSec(createdAtMs: number, nowMs = Date.now()): number {
  const elapsed = nowMs - createdAtMs;
  if (elapsed >= OTP_RESEND_COOLDOWN_MS) return 0;
  return Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
}

export interface OtpStateRecord {
  email: string;
  mode: OtpMode;
  expiresAt: number;
  attempts: number;
  verified: boolean;
  createdAt: number;
}

export type OtpCheckOutcome =
  | { ok: true; nextRecord: OtpStateRecord }
  | {
      ok: false;
      reason: 'already_used' | 'expired' | 'invalid_format' | 'wrong_code' | 'too_many_attempts';
      remainingAttempts: number;
      nextRecord: OtpStateRecord;
    };

export function evaluateOtpAttempt(
  record: OtpStateRecord,
  submittedCode: string,
  matchesDigest: boolean,
  nowMs = Date.now()
): OtpCheckOutcome {
  if (record.verified) {
    return {
      ok: false,
      reason: 'already_used',
      remainingAttempts: 0,
      nextRecord: record,
    };
  }
  if (nowMs > record.expiresAt) {
    return {
      ok: false,
      reason: 'expired',
      remainingAttempts: 0,
      nextRecord: record,
    };
  }
  if (!isValidSixDigitCode(submittedCode)) {
    return {
      ok: false,
      reason: 'invalid_format',
      remainingAttempts: Math.max(0, OTP_MAX_ATTEMPTS - record.attempts),
      nextRecord: record,
    };
  }
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    return {
      ok: false,
      reason: 'too_many_attempts',
      remainingAttempts: 0,
      nextRecord: record,
    };
  }

  const nextAttempts = record.attempts + 1;
  if (!matchesDigest) {
    const locked = nextAttempts >= OTP_MAX_ATTEMPTS;
    return {
      ok: false,
      reason: locked ? 'too_many_attempts' : 'wrong_code',
      remainingAttempts: Math.max(0, OTP_MAX_ATTEMPTS - nextAttempts),
      nextRecord: { ...record, attempts: nextAttempts },
    };
  }

  return {
    ok: true,
    nextRecord: { ...record, attempts: nextAttempts, verified: true },
  };
}

function titleCaseWord(word: string): string {
  const clean = word.replace(/[^a-zA-Z0-9]/g, '');
  if (!clean) return '';
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

export function derivePlayerNamesFromEmail(email: string): {
  firstName: string;
  lastName: string;
} {
  const local = normalizeEmail(email).split('@')[0] || 'player';
  const parts = local
    .split(/[._-]+/)
    .map(titleCaseWord)
    .filter(Boolean);
  if (parts.length >= 2) {
    return {
      firstName: parts[0].slice(0, 40),
      lastName: parts.slice(1).join(' ').slice(0, 40),
    };
  }
  return {
    firstName: (parts[0] || 'Player').slice(0, 40),
    lastName: 'NetWise',
  };
}
