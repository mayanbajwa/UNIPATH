import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';
import nodemailer from 'nodemailer';

export const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
export const MAX_OTP_ATTEMPTS = 5;
export const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds

export const DISPOSABLE_EMAIL_DOMAINS = new Set<string>([
  '10minutemail.com',
  '10minutemail.net',
  '10minutemail.org',
  '20minutemail.com',
  '33mail.com',
  'anonbox.net',
  'burnermail.io',
  'crazymailing.com',
  'discard.email',
  'dispostable.com',
  'dropmail.me',
  'emailondeck.com',
  'eyepaste.com',
  'fakeinbox.com',
  'fakemail.net',
  'fakemailgenerator.com',
  'generator.email',
  'getairmail.com',
  'getnada.com',
  'guerrillamail.biz',
  'guerrillamail.com',
  'guerrillamail.de',
  'guerrillamail.info',
  'guerrillamail.net',
  'guerrillamail.org',
  'harakirimail.com',
  'inboxbear.com',
  'inboxkitten.com',
  'jetable.org',
  'mailcatch.com',
  'maildrop.cc',
  'mailexpire.com',
  'mailinator.com',
  'mailinator.net',
  'mailinator.org',
  'mailnesia.com',
  'mintemail.com',
  'mohmal.com',
  'mytemp.email',
  'nada.email',
  'sharklasers.com',
  'spam4.me',
  'spambog.com',
  'spamgourmet.com',
  'temp-mail.io',
  'temp-mail.org',
  'tempail.com',
  'tempinbox.com',
  'tempmail.com',
  'tempmail.net',
  'tempmailo.com',
  'tempr.email',
  'throwawaymail.com',
  'trashmail.com',
  'trashmail.de',
  'trashmail.net',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
  'example.com',
  'example.net',
  'example.org',
  'test.com',
  'invalid.com',
  'localhost',
]);

export interface MxRecordLike {
  exchange: string;
  priority: number;
}

export type MxResolver = (domain: string) => Promise<MxRecordLike[]>;

export interface OtpEmailPayload {
  to: string;
  recipientName: string;
  otpCode: string;
  expiresInMinutes: number;
}

export type MailSender = (payload: OtpEmailPayload) => Promise<void>;

export interface StoredUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  verified: boolean;
  createdAt: string;
  verifiedAt: string | null;
  otpHash: string | null;
  otpSalt: string | null;
  otpExpiresAt: number | null;
  otpAttempts: number;
  otpLastSentAt: number | null;
  savedState: Record<string, unknown> | null;
}

export interface StoredSessionRecord {
  tokenHash: string;
  userId: string;
  createdAt: number;
  expiresAt: number;
}

interface AuthStoreFile {
  users: Record<string, StoredUserRecord>;
  sessions: Record<string, StoredSessionRecord>;
}

export class AuthServiceError extends Error {
  statusCode: number;
  code: string;
  meta?: Record<string, unknown>;

  constructor(
    message: string,
    statusCode: number,
    code: string,
    meta?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AuthServiceError';
    this.statusCode = statusCode;
    this.code = code;
    this.meta = meta;
  }
}

export function normalizeEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export function validateEmailSyntax(email: string): { valid: boolean; reason?: string; domain?: string } {
  const clean = normalizeEmail(email);
  if (!clean) {
    return { valid: false, reason: 'Email address is required.' };
  }
  if (clean.length > 254 || /\s/.test(clean)) {
    return { valid: false, reason: 'Please enter a valid email address without spaces.' };
  }
  const parts = clean.split('@');
  if (parts.length !== 2) {
    return { valid: false, reason: 'Email address must include a single @ symbol.' };
  }
  const [local, domain] = parts;
  if (!local || local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return { valid: false, reason: 'Email username format is invalid.' };
  }
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local)) {
    return { valid: false, reason: 'Email username contains unsupported characters.' };
  }
  if (
    !domain ||
    domain.length > 253 ||
    !domain.includes('.') ||
    domain.startsWith('.') ||
    domain.endsWith('.') ||
    domain.includes('..')
  ) {
    return { valid: false, reason: 'Email domain format is invalid.' };
  }
  const labels = domain.split('.');
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,24}$/i.test(tld)) {
    return { valid: false, reason: 'Email domain top-level extension is invalid.' };
  }
  for (const label of labels) {
    if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)) {
      return { valid: false, reason: 'Email domain contains invalid characters.' };
    }
  }
  return { valid: true, domain };
}

export function isDisposableEmailDomain(domain: string): boolean {
  const lower = domain.trim().toLowerCase();
  if (!lower) return true;
  if (DISPOSABLE_EMAIL_DOMAINS.has(lower)) return true;
  const labels = lower.split('.');
  for (let i = 1; i < labels.length - 1; i++) {
    const parent = labels.slice(i).join('.');
    if (DISPOSABLE_EMAIL_DOMAINS.has(parent)) {
      return true;
    }
  }
  return false;
}

export async function verifyEmailDomainMx(
  domain: string,
  resolver: MxResolver = (d) => dns.resolveMx(d)
): Promise<{ valid: boolean; reason?: string }> {
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(Object.assign(new Error('DNS lookup timed out'), { code: 'ETIMEOUT' })), 4000);
    });
    const records = await Promise.race([resolver(domain), timeoutPromise]);
    const validExchanges = Array.isArray(records)
      ? records.filter(
          (r) =>
            typeof r?.exchange === 'string' &&
            r.exchange.trim() !== '' &&
            r.exchange.trim() !== '.' &&
            r.exchange.trim().toLowerCase() !== 'localhost'
        )
      : [];
    if (validExchanges.length === 0) {
      return {
        valid: false,
        reason: `No active mail server (MX record) was found for "${domain}". Please use a genuine email address.`,
      };
    }
    return { valid: true };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? '';
    if (
      code === 'ENOTFOUND' ||
      code === 'ENODATA' ||
      code === 'ENOTIMP' ||
      code === 'ESERVFAIL' ||
      code === 'EREFUSED'
    ) {
      return {
        valid: false,
        reason: `Domain "${domain}" does not exist or cannot receive email (no valid MX records).`,
      };
    }
    return {
      valid: false,
      reason: `Could not verify mail server records for "${domain}". Check your connection or try a standard email provider.`,
    };
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expectedBuf = Buffer.from(keyHex, 'hex');
  const actualBuf = crypto.scryptSync(password, salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtp(email: string, otpCode: string, salt: string): string {
  return crypto
    .createHmac('sha256', salt)
    .update(`${normalizeEmail(email)}:${otpCode.trim()}`)
    .digest('hex');
}

export function verifyOtpHash(email: string, otpCode: string, salt: string, storedHash: string): boolean {
  const candidateHex = hashOtp(email, otpCode, salt);
  const candidateBuf = Buffer.from(candidateHex, 'hex');
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (candidateBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(candidateBuf, storedBuf);
}

function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function isEmailDeliveryConfigured(): boolean {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey && !resendKey.startsWith('REPLACE_')) {
    return true;
  }
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  return Boolean(smtpHost && smtpUser && smtpPass);
}

export async function sendOtpEmailViaEnv(payload: OtpEmailPayload): Promise<void> {
  const subject = `${payload.otpCode} is your UniPath verification code`;
  const textBody = [
    `Hello ${payload.recipientName},`,
    '',
    `Your UniPath 6-digit email verification code is: ${payload.otpCode}`,
    `This code expires in ${payload.expiresInMinutes} minutes.`,
    '',
    'If you did not request this account on UniPath, you can safely ignore this email.',
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="margin: 0 0 8px; color: #1e3a8a; font-size: 20px;">Verify your UniPath account</h2>
      <p style="margin: 0 0 16px; font-size: 14px; color: #475569;">Hello ${payload.recipientName.replace(/[<>&"]/g, '')}, enter this 6-digit code to activate your student workspace:</p>
      <div style="font-family: monospace; font-size: 32px; font-weight: 700; letter-spacing: 6px; padding: 16px 20px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; text-align: center; color: #0f172a;">
        ${payload.otpCode}
      </div>
      <p style="margin: 16px 0 0; font-size: 13px; color: #64748b;">
        This verification code expires in <strong>${payload.expiresInMinutes} minutes</strong> and allows up to 5 entry attempts.
      </p>
    </div>
  `.trim();

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey && !resendKey.startsWith('REPLACE_')) {
    const from = process.env.EMAIL_FROM?.trim() || 'UniPath Verification <onboarding@resend.dev>';
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });
    if (!response.ok) {
      const details = await response.text();
      throw new AuthServiceError(
        `Email service rejected verification dispatch (${response.status}). Check RESEND_API_KEY and EMAIL_FROM.`,
        502,
        'EMAIL_SEND_FAILED',
        { details }
      );
    }
    return;
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT) || 587;
  const smtpSecure = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || smtpPort === 465;
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser || 'no-reply@unipath.edu.pk';

  if (!smtpHost || !smtpUser || !smtpPass) {
    throw new AuthServiceError(
      'Email verification service is not configured. Add SMTP_HOST/SMTP_USER/SMTP_PASS or RESEND_API_KEY in your .env file to send verification OTP codes, or use Offline Demo Mode for local preview.',
      503,
      'EMAIL_SERVICE_UNCONFIGURED'
    );
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  try {
    await transporter.sendMail({
      from: smtpFrom,
      to: payload.to,
      subject,
      text: textBody,
      html: htmlBody,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'SMTP transport error';
    throw new AuthServiceError(
      `Could not send verification email via SMTP: ${msg}`,
      502,
      'EMAIL_SEND_FAILED'
    );
  }
}

export interface AuthServiceOptions {
  storeFilePath?: string;
  resolveMx?: MxResolver;
  sendMail?: MailSender;
  now?: () => number;
}

export function createAuthService(options: AuthServiceOptions = {}) {
  const storePath =
    options.storeFilePath ?? path.resolve(process.cwd(), '.unipath-auth.json');
  const resolveMx = options.resolveMx ?? ((domain: string) => dns.resolveMx(domain));
  const sendMail = options.sendMail ?? sendOtpEmailViaEnv;
  const now = options.now ?? (() => Date.now());

  function readStore(): AuthStoreFile {
    try {
      if (!fs.existsSync(storePath)) {
        return { users: {}, sessions: {} };
      }
      const raw = fs.readFileSync(storePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<AuthStoreFile>;
      return {
        users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
        sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
      };
    } catch {
      return { users: {}, sessions: {} };
    }
  }

  function writeStore(store: AuthStoreFile): void {
    const dir = path.dirname(storePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(storePath, JSON.stringify(store, null, 2), { mode: 0o600 });
  }

  function sanitizePublicUser(record: StoredUserRecord) {
    return {
      id: record.id,
      name: record.name,
      email: record.email,
      verified: record.verified,
      authMode: 'verified-email' as const,
      createdAt: record.createdAt,
    };
  }

  function issueSession(store: AuthStoreFile, userId: string): string {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashSessionToken(rawToken);
    const ts = now();
    // Prune expired sessions
    for (const [k, sess] of Object.entries(store.sessions)) {
      if (sess.expiresAt <= ts) {
        delete store.sessions[k];
      }
    }
    store.sessions[tokenHash] = {
      tokenHash,
      userId,
      createdAt: ts,
      expiresAt: ts + 7 * 24 * 60 * 60 * 1000,
    };
    return rawToken;
  }

  async function validateDeliverableEmail(rawEmail: string): Promise<string> {
    const cleanEmail = normalizeEmail(rawEmail);
    const syntax = validateEmailSyntax(cleanEmail);
    if (!syntax.valid || !syntax.domain) {
      throw new AuthServiceError(syntax.reason ?? 'Invalid email format.', 400, 'INVALID_EMAIL_FORMAT');
    }
    if (isDisposableEmailDomain(syntax.domain)) {
      throw new AuthServiceError(
        `Disposable or temporary email domains ("${syntax.domain}") are not allowed. Please register with a real personal or institutional email.`,
        400,
        'DISPOSABLE_EMAIL_REJECTED'
      );
    }
    const mxCheck = await verifyEmailDomainMx(syntax.domain, resolveMx);
    if (!mxCheck.valid) {
      throw new AuthServiceError(
        mxCheck.reason ?? 'Email domain failed mail server (MX) verification.',
        400,
        'EMAIL_MX_INVALID'
      );
    }
    return cleanEmail;
  }

  async function register(input: { name: string; email: string; password: string }) {
    const cleanName = input.name.trim();
    if (cleanName.length < 2 || cleanName.length > 80) {
      throw new AuthServiceError('Please enter your full name (2–80 characters).', 400, 'INVALID_NAME');
    }
    if (typeof input.password !== 'string' || input.password.length < 8) {
      throw new AuthServiceError('Password must be at least 8 characters long.', 400, 'WEAK_PASSWORD');
    }

    const cleanEmail = await validateDeliverableEmail(input.email);
    const store = readStore();
    const existing = store.users[cleanEmail];
    const ts = now();

    if (existing && existing.verified) {
      throw new AuthServiceError(
        'An account with this verified email already exists. Please sign in instead.',
        409,
        'EMAIL_ALREADY_REGISTERED'
      );
    }

    if (existing && !existing.verified && existing.otpLastSentAt !== null) {
      const elapsed = ts - existing.otpLastSentAt;
      if (elapsed < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        throw new AuthServiceError(
          `A verification code was recently sent to ${cleanEmail}. Please wait ${waitSec}s before requesting another code.`,
          429,
          'RESEND_COOLDOWN',
          { cooldownSeconds: waitSec }
        );
      }
    }

    const otpCode = generateOtpCode();
    const otpSalt = crypto.randomBytes(16).toString('hex');
    const otpHash = hashOtp(cleanEmail, otpCode, otpSalt);
    const otpExpiresAt = ts + OTP_EXPIRY_MS;

    // Send email BEFORE persisting unverified/updated OTP if service is unconfigured
    await sendMail({
      to: cleanEmail,
      recipientName: cleanName,
      otpCode,
      expiresInMinutes: 10,
    });

    const userRecord: StoredUserRecord = {
      id: existing?.id ?? `usr-${crypto.randomUUID()}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(input.password),
      verified: false,
      createdAt: existing?.createdAt ?? new Date(ts).toISOString(),
      verifiedAt: null,
      otpHash,
      otpSalt,
      otpExpiresAt,
      otpAttempts: 0,
      otpLastSentAt: ts,
      savedState: existing?.savedState ?? null,
    };

    store.users[cleanEmail] = userRecord;
    writeStore(store);

    return {
      status: 'pending_verification' as const,
      email: cleanEmail,
      expiresAt: new Date(otpExpiresAt).toISOString(),
      resendCooldownSeconds: Math.ceil(RESEND_COOLDOWN_MS / 1000),
      message: `A 6-digit verification code was sent to ${cleanEmail}. Enter it within 10 minutes to activate your account.`,
    };
  }

  async function verifyOtp(input: { email: string; code: string }) {
    const cleanEmail = normalizeEmail(input.email);
    const code = input.code.trim();
    if (!/^\d{6}$/.test(code)) {
      throw new AuthServiceError('Please enter the 6-digit numeric verification code.', 400, 'INVALID_OTP_FORMAT');
    }

    const store = readStore();
    const user = store.users[cleanEmail];
    if (!user) {
      throw new AuthServiceError('No pending account found for this email address.', 404, 'USER_NOT_FOUND');
    }
    if (user.verified) {
      throw new AuthServiceError('This email address is already verified. Please sign in.', 400, 'ALREADY_VERIFIED');
    }

    const ts = now();
    if (!user.otpHash || !user.otpSalt || !user.otpExpiresAt) {
      throw new AuthServiceError(
        'No active verification code remains. Please click Resend Code to get a new 6-digit code.',
        400,
        'OTP_INVALIDATED'
      );
    }

    if (ts > user.otpExpiresAt) {
      user.otpHash = null;
      user.otpSalt = null;
      user.otpExpiresAt = null;
      writeStore(store);
      throw new AuthServiceError(
        'This verification code has expired (10-minute limit). Please request a new code.',
        400,
        'OTP_EXPIRED'
      );
    }

    if (user.otpAttempts >= MAX_OTP_ATTEMPTS) {
      user.otpHash = null;
      user.otpSalt = null;
      user.otpExpiresAt = null;
      writeStore(store);
      throw new AuthServiceError(
        'Maximum verification attempts exceeded. This code has been invalidated; please request a new code.',
        429,
        'OTP_MAX_ATTEMPTS'
      );
    }

    const match = verifyOtpHash(cleanEmail, code, user.otpSalt, user.otpHash);
    if (!match) {
      user.otpAttempts += 1;
      const remaining = Math.max(0, MAX_OTP_ATTEMPTS - user.otpAttempts);
      if (remaining === 0) {
        user.otpHash = null;
        user.otpSalt = null;
        user.otpExpiresAt = null;
        writeStore(store);
        throw new AuthServiceError(
          'Incorrect verification code. Maximum 5 attempts reached—code invalidated. Please click Resend Code.',
          429,
          'OTP_MAX_ATTEMPTS',
          { remainingAttempts: 0 }
        );
      }
      writeStore(store);
      throw new AuthServiceError(
        `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before code invalidation.`,
        400,
        'OTP_INCORRECT',
        { remainingAttempts: remaining }
      );
    }

    user.verified = true;
    user.verifiedAt = new Date(ts).toISOString();
    user.otpHash = null;
    user.otpSalt = null;
    user.otpExpiresAt = null;
    user.otpAttempts = 0;

    const token = issueSession(store, user.id);
    writeStore(store);

    return {
      user: sanitizePublicUser(user),
      token,
      savedState: user.savedState,
    };
  }

  async function resendOtp(input: { email: string }) {
    const cleanEmail = await validateDeliverableEmail(input.email);
    const store = readStore();
    const user = store.users[cleanEmail];
    if (!user) {
      throw new AuthServiceError('No registration found for this email address.', 404, 'USER_NOT_FOUND');
    }
    if (user.verified) {
      throw new AuthServiceError('This account is already verified. Please sign in.', 400, 'ALREADY_VERIFIED');
    }

    const ts = now();
    if (user.otpLastSentAt !== null) {
      const elapsed = ts - user.otpLastSentAt;
      if (elapsed < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        throw new AuthServiceError(
          `Please wait ${waitSec}s before requesting another verification code.`,
          429,
          'RESEND_COOLDOWN',
          { cooldownSeconds: waitSec }
        );
      }
    }

    const otpCode = generateOtpCode();
    const otpSalt = crypto.randomBytes(16).toString('hex');
    const otpHash = hashOtp(cleanEmail, otpCode, otpSalt);
    const otpExpiresAt = ts + OTP_EXPIRY_MS;

    await sendMail({
      to: cleanEmail,
      recipientName: user.name,
      otpCode,
      expiresInMinutes: 10,
    });

    user.otpHash = otpHash;
    user.otpSalt = otpSalt;
    user.otpExpiresAt = otpExpiresAt;
    user.otpAttempts = 0;
    user.otpLastSentAt = ts;
    writeStore(store);

    return {
      email: cleanEmail,
      expiresAt: new Date(otpExpiresAt).toISOString(),
      resendCooldownSeconds: Math.ceil(RESEND_COOLDOWN_MS / 1000),
      message: `A new 6-digit verification code has been sent to ${cleanEmail}.`,
    };
  }

  async function login(input: { email: string; password: string }) {
    const cleanEmail = normalizeEmail(input.email);
    const syntax = validateEmailSyntax(cleanEmail);
    if (!syntax.valid) {
      throw new AuthServiceError(syntax.reason ?? 'Invalid email address.', 400, 'INVALID_EMAIL_FORMAT');
    }
    if (typeof input.password !== 'string' || input.password.length === 0) {
      throw new AuthServiceError('Password is required.', 400, 'INVALID_PASSWORD');
    }

    const store = readStore();
    const user = store.users[cleanEmail];
    if (!user || !verifyPassword(input.password, user.passwordHash)) {
      throw new AuthServiceError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    if (!user.verified) {
      const ts = now();
      const elapsed = user.otpLastSentAt ? ts - user.otpLastSentAt : RESEND_COOLDOWN_MS;
      const cooldownSeconds =
        elapsed < RESEND_COOLDOWN_MS ? Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000) : 0;
      throw new AuthServiceError(
        'Your email address has not been verified yet. Enter your 6-digit verification code or resend a new code to continue.',
        403,
        'EMAIL_NOT_VERIFIED',
        {
          pendingVerification: true,
          email: cleanEmail,
          resendCooldownSeconds: cooldownSeconds,
          expiresAt: user.otpExpiresAt ? new Date(user.otpExpiresAt).toISOString() : null,
        }
      );
    }

    const token = issueSession(store, user.id);
    writeStore(store);

    return {
      user: sanitizePublicUser(user),
      token,
      savedState: user.savedState,
    };
  }

  function authenticateToken(rawToken: string | undefined | null) {
    if (!rawToken || typeof rawToken !== 'string') {
      throw new AuthServiceError('Authentication required.', 401, 'UNAUTHORIZED');
    }
    const tokenHash = hashSessionToken(rawToken.trim());
    const store = readStore();
    const session = store.sessions[tokenHash];
    if (!session || session.expiresAt <= now()) {
      if (session) {
        delete store.sessions[tokenHash];
        writeStore(store);
      }
      throw new AuthServiceError('Session expired or invalid. Please sign in again.', 401, 'SESSION_EXPIRED');
    }
    const user = Object.values(store.users).find((u) => u.id === session.userId);
    if (!user) {
      throw new AuthServiceError('Account not found.', 401, 'UNAUTHORIZED');
    }
    if (!user.verified) {
      throw new AuthServiceError('Account email is not verified.', 403, 'EMAIL_NOT_VERIFIED');
    }
    return { user: sanitizePublicUser(user), savedState: user.savedState };
  }

  function saveUserState(rawToken: string | undefined | null, savedState: Record<string, unknown>) {
    const { user } = authenticateToken(rawToken);
    const store = readStore();
    const record = store.users[user.email];
    if (!record) {
      throw new AuthServiceError('Account not found.', 404, 'USER_NOT_FOUND');
    }
    record.savedState = savedState;
    writeStore(store);
    return { ok: true };
  }

  function logout(rawToken: string | undefined | null) {
    if (!rawToken) return { ok: true };
    const tokenHash = hashSessionToken(rawToken.trim());
    const store = readStore();
    if (store.sessions[tokenHash]) {
      delete store.sessions[tokenHash];
      writeStore(store);
    }
    return { ok: true };
  }

  return {
    register,
    verifyOtp,
    resendOtp,
    login,
    authenticateToken,
    saveUserState,
    logout,
  };
}
