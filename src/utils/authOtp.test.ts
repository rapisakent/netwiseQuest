import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  derivePlayerNamesFromEmail,
  evaluateOtpAttempt,
  formatCountdownMmSs,
  getResendCooldownRemainingSec,
  isValidEmail,
  isValidSixDigitCode,
  OTP_EXPIRY_MS,
  OTP_MAX_ATTEMPTS,
  type OtpStateRecord,
} from './authOtp';

describe('authOtp pure validation and OTP state machine', () => {
  it('accepts any valid email domain and rejects malformed addresses', () => {
    assert.equal(isValidEmail('player@gmail.com'), true);
    assert.equal(isValidEmail('student@yahoo.com'), true);
    assert.equal(isValidEmail('juan.delacruz@dorsu.edu.ph'), true);
    assert.equal(isValidEmail('invalid-email'), false);
    assert.equal(isValidEmail('user@localhost'), false);
    assert.equal(isValidEmail('   '), false);
  });

  it('validates 6-digit numerical codes and countdown formatting', () => {
    assert.equal(isValidSixDigitCode('123456'), true);
    assert.equal(isValidSixDigitCode('000000'), true);
    assert.equal(isValidSixDigitCode('12345'), false);
    assert.equal(isValidSixDigitCode('12345a'), false);
    assert.equal(formatCountdownMmSs(600), '10:00');
    assert.equal(formatCountdownMmSs(65), '01:05');
    assert.equal(formatCountdownMmSs(-3), '00:00');
  });

  it('enforces 60s resend cooldown accurately', () => {
    const createdAt = 1_000_000;
    assert.equal(getResendCooldownRemainingSec(createdAt, createdAt + 1_000), 59);
    assert.equal(getResendCooldownRemainingSec(createdAt, createdAt + 59_500), 1);
    assert.equal(getResendCooldownRemainingSec(createdAt, createdAt + 60_000), 0);
  });

  it('enforces 10-minute expiry, 5 wrong attempts max, and single-use verification', () => {
    const start = 1_000_000;
    let record: OtpStateRecord = {
      email: 'test@gmail.com',
      mode: 'signup',
      createdAt: start,
      expiresAt: start + OTP_EXPIRY_MS,
      attempts: 0,
      verified: false,
    };

    const expired = evaluateOtpAttempt(record, '123456', true, start + OTP_EXPIRY_MS + 1);
    assert.equal(expired.ok, false);
    if (!expired.ok) assert.equal(expired.reason, 'expired');

    for (let i = 1; i < OTP_MAX_ATTEMPTS; i += 1) {
      const wrong = evaluateOtpAttempt(record, '000000', false, start + 5_000);
      assert.equal(wrong.ok, false);
      if (!wrong.ok) {
        assert.equal(wrong.reason, 'wrong_code');
        assert.equal(wrong.remainingAttempts, OTP_MAX_ATTEMPTS - i);
      }
      record = wrong.nextRecord;
    }

    const locked = evaluateOtpAttempt(record, '000000', false, start + 6_000);
    assert.equal(locked.ok, false);
    if (!locked.ok) {
      assert.equal(locked.reason, 'too_many_attempts');
      assert.equal(locked.remainingAttempts, 0);
    }

    const freshRecord: OtpStateRecord = {
      email: 'test@gmail.com',
      mode: 'login',
      createdAt: start,
      expiresAt: start + OTP_EXPIRY_MS,
      attempts: 0,
      verified: false,
    };
    const success = evaluateOtpAttempt(freshRecord, '654321', true, start + 10_000);
    assert.equal(success.ok, true);
    assert.equal(success.nextRecord.verified, true);

    const reuse = evaluateOtpAttempt(success.nextRecord, '654321', true, start + 11_000);
    assert.equal(reuse.ok, false);
    if (!reuse.ok) assert.equal(reuse.reason, 'already_used');
  });

  it('derives clean player names from any email', () => {
    assert.deepEqual(derivePlayerNamesFromEmail('britney.david@gmail.com'), {
      firstName: 'Britney',
      lastName: 'David',
    });
    assert.deepEqual(derivePlayerNamesFromEmail('alex@yahoo.com'), {
      firstName: 'Alex',
      lastName: 'NetWise',
    });
  });
});
