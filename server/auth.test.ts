import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  AuthServiceError,
  createAuthService,
  isDisposableEmailDomain,
  OtpEmailPayload,
  validateEmailSyntax,
  verifyEmailDomainMx,
} from './auth';

function createTempStorePath() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unipath-auth-test-'));
  return path.join(dir, 'auth-store.json');
}

test('validateEmailSyntax and isDisposableEmailDomain catch invalid and throwaway addresses', () => {
  assert.equal(validateEmailSyntax('not-an-email').valid, false);
  assert.equal(validateEmailSyntax('student@domain').valid, false);
  assert.equal(validateEmailSyntax('student..name@gmail.com').valid, false);
  assert.equal(validateEmailSyntax('student.name@gmail.com').valid, true);

  assert.equal(isDisposableEmailDomain('mailinator.com'), true);
  assert.equal(isDisposableEmailDomain('sub.yopmail.com'), true);
  assert.equal(isDisposableEmailDomain('tempmail.com'), true);
  assert.equal(isDisposableEmailDomain('gmail.com'), false);
  assert.equal(isDisposableEmailDomain('nust.edu.pk'), false);
});

test('verifyEmailDomainMx rejects missing or null MX records', async () => {
  const missingMx = await verifyEmailDomainMx('nonexistent-fake-domain.pk', async () => {
    const err = Object.assign(new Error('queryMx ENOTFOUND'), { code: 'ENOTFOUND' });
    throw err;
  });
  assert.equal(missingMx.valid, false);

  const nullMx = await verifyEmailDomainMx('nullmx.example', async () => [
    { exchange: '.', priority: 0 },
  ]);
  assert.equal(nullMx.valid, false);

  const validMx = await verifyEmailDomainMx('gmail.com', async () => [
    { exchange: 'gmail-smtp-in.l.google.com', priority: 5 },
  ]);
  assert.equal(validMx.valid, true);
});

test('full OTP registration, unverified login block, hashed storage, and verified session access', async () => {
  const storePath = createTempStorePath();
  let currentMs = 1_700_000_000_000;
  const sentEmails: OtpEmailPayload[] = [];

  const auth = createAuthService({
    storeFilePath: storePath,
    now: () => currentMs,
    resolveMx: async () => [{ exchange: 'mx.gmail.com', priority: 10 }],
    sendMail: async (payload) => {
      sentEmails.push(payload);
    },
  });

  // 1. Reject disposable email
  await assert.rejects(
    () => auth.register({ name: 'Ali Raza', email: 'ali@mailinator.com', password: 'StrongPassword123' }),
    (err: unknown) => err instanceof AuthServiceError && err.code === 'DISPOSABLE_EMAIL_REJECTED'
  );

  // 2. Register legitimate email -> creates unverified account & sends 6-digit OTP
  const regResult = await auth.register({
    name: 'Ali Raza',
    email: 'ali.raza@gmail.com',
    password: 'StrongPassword123',
  });
  assert.equal(regResult.status, 'pending_verification');
  assert.equal(sentEmails.length, 1);
  const otpCode = sentEmails[0].otpCode;
  assert.match(otpCode, /^\d{6}$/);

  // Ensure OTP and password are NOT stored in plaintext on disk
  const rawDisk = fs.readFileSync(storePath, 'utf8');
  assert.equal(rawDisk.includes(otpCode), false, 'OTP must be hashed on disk');
  assert.equal(rawDisk.includes('StrongPassword123'), false, 'Password must be hashed on disk');

  // 3. Unverified account MUST be blocked from logging in
  await assert.rejects(
    () => auth.login({ email: 'ali.raza@gmail.com', password: 'StrongPassword123' }),
    (err: unknown) => err instanceof AuthServiceError && err.code === 'EMAIL_NOT_VERIFIED'
  );

  // 4. Verify with exact 6-digit OTP -> succeeds and issues Bearer token
  const verified = await auth.verifyOtp({ email: 'ali.raza@gmail.com', code: otpCode });
  assert.equal(verified.user.verified, true);
  assert.ok(verified.token.length >= 32);

  // 5. Verified account can save/read user state via token
  auth.saveUserState(verified.token, { savedUniversityIds: ['nust-islamabad'] });
  const me = auth.authenticateToken(verified.token);
  assert.equal(me.user.email, 'ali.raza@gmail.com');
  assert.deepEqual(me.savedState, { savedUniversityIds: ['nust-islamabad'] });

  fs.rmSync(path.dirname(storePath), { recursive: true, force: true });
});

test('OTP enforces 5 max wrong attempts, 10-min expiry, and 60-second resend cooldown', async () => {
  const storePath = createTempStorePath();
  let currentMs = 1_700_000_000_000;
  const sentEmails: OtpEmailPayload[] = [];

  const auth = createAuthService({
    storeFilePath: storePath,
    now: () => currentMs,
    resolveMx: async () => [{ exchange: 'mx.gmail.com', priority: 10 }],
    sendMail: async (payload) => {
      sentEmails.push(payload);
    },
  });

  await auth.register({
    name: 'Sara Malik',
    email: 'sara.malik@gmail.com',
    password: 'Password1234',
  });
  const firstOtp = sentEmails[0].otpCode;
  const wrongOtp = firstOtp === '000000' ? '111111' : '000000';

  // 4 wrong attempts show remaining count, 5th invalidates the code
  for (let i = 1; i <= 4; i++) {
    await assert.rejects(
      () => auth.verifyOtp({ email: 'sara.malik@gmail.com', code: wrongOtp }),
      (err: unknown) => err instanceof AuthServiceError && err.code === 'OTP_INCORRECT'
    );
  }
  await assert.rejects(
    () => auth.verifyOtp({ email: 'sara.malik@gmail.com', code: wrongOtp }),
    (err: unknown) => err instanceof AuthServiceError && err.code === 'OTP_MAX_ATTEMPTS'
  );

  // Even the real firstOtp now fails because code was invalidated
  await assert.rejects(
    () => auth.verifyOtp({ email: 'sara.malik@gmail.com', code: firstOtp }),
    (err: unknown) => err instanceof AuthServiceError && err.code === 'OTP_INVALIDATED'
  );

  // Resend blocked during 60s cooldown
  currentMs += 20_000;
  await assert.rejects(
    () => auth.resendOtp({ email: 'sara.malik@gmail.com' }),
    (err: unknown) => err instanceof AuthServiceError && err.code === 'RESEND_COOLDOWN'
  );

  // Resend allowed after 60s
  currentMs += 45_000;
  await auth.resendOtp({ email: 'sara.malik@gmail.com' });
  assert.equal(sentEmails.length, 2);
  const secondOtp = sentEmails[1].otpCode;

  // Code expires after 10 minutes
  currentMs += 10 * 60 * 1000 + 1;
  await assert.rejects(
    () => auth.verifyOtp({ email: 'sara.malik@gmail.com', code: secondOtp }),
    (err: unknown) => err instanceof AuthServiceError && err.code === 'OTP_EXPIRED'
  );

  fs.rmSync(path.dirname(storePath), { recursive: true, force: true });
});
