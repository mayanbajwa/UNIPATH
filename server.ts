import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  AuthServiceError,
  createAuthService,
  isEmailDeliveryConfigured,
  isDisposableEmailDomain,
  validateEmailSyntax,
  verifyEmailDomainMx,
} from './server/auth';
import { portalsRouter } from './server/portals/routes';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

function getValidApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

function extractBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

function handleAuthError(res: express.Response, err: unknown) {
  if (err instanceof AuthServiceError) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...(err.meta ?? {}),
    });
  }
  const msg = err instanceof Error ? err.message : 'Unexpected authentication error';
  return res.status(500).json({ error: msg, code: 'INTERNAL_AUTH_ERROR' });
}

interface CounsellorPayload {
  message?: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  profile?: Record<string, unknown> | null;
  relevantUniversities?: Array<Record<string, unknown>>;
  relevantScholarships?: Array<Record<string, unknown>>;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const authService = createAuthService();

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      geminiConfigured: getValidApiKey() !== null,
      emailConfigured:
        isEmailDeliveryConfigured() ||
        Boolean(process.env.EMAIL_USER?.trim() && process.env.EMAIL_PASS?.trim()),
    });
  });

  app.use('/api/portals', portalsRouter);

  app.post('/api/auth/validate-email', async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const syntax = validateEmailSyntax(email);
    if (!syntax.valid || !syntax.domain) {
      return res.status(400).json({ valid: false, error: syntax.reason, code: 'INVALID_EMAIL_FORMAT' });
    }
    if (isDisposableEmailDomain(syntax.domain)) {
      return res.status(400).json({
        valid: false,
        error: `Disposable or temporary email domains ("${syntax.domain}") are not allowed.`,
        code: 'DISPOSABLE_EMAIL_REJECTED',
      });
    }
    const mx = await verifyEmailDomainMx(syntax.domain);
    if (!mx.valid) {
      return res.status(400).json({
        valid: false,
        error: mx.reason,
        code: 'EMAIL_MX_INVALID',
      });
    }
    return res.json({ valid: true });
  });

  app.post('/api/auth/register', async (req, res) => {
    try {
      const name = typeof req.body?.name === 'string' ? req.body.name : '';
      const email = typeof req.body?.email === 'string' ? req.body.email : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const result = await authService.register({ name, email, password });
      return res.status(201).json(result);
    } catch (err) {
      return handleAuthError(res, err);
    }
  });

  app.post('/api/auth/verify-otp', async (req, res) => {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email : '';
      const code = typeof req.body?.code === 'string' ? req.body.code : '';
      const result = await authService.verifyOtp({ email, code });
      return res.json(result);
    } catch (err) {
      return handleAuthError(res, err);
    }
  });

  app.post('/api/auth/resend-otp', async (req, res) => {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email : '';
      const result = await authService.resendOtp({ email });
      return res.json(result);
    } catch (err) {
      return handleAuthError(res, err);
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const result = await authService.login({ email, password });
      return res.json(result);
    } catch (err) {
      return handleAuthError(res, err);
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    try {
      const token = extractBearerToken(req);
      return res.json(authService.logout(token));
    } catch (err) {
      return handleAuthError(res, err);
    }
  });

  app.get('/api/auth/me', (req, res) => {
    try {
      const token = extractBearerToken(req);
      const result = authService.authenticateToken(token);
      return res.json(result);
    } catch (err) {
      return handleAuthError(res, err);
    }
  });

  app.put('/api/user/state', (req, res) => {
    try {
      const token = extractBearerToken(req);
      const savedState =
        req.body && typeof req.body.state === 'object' && req.body.state !== null
          ? (req.body.state as Record<string, unknown>)
          : null;
      if (!savedState) {
        return res.status(400).json({ error: 'Invalid user workspace state payload.', code: 'INVALID_INPUT' });
      }
      return res.json(authService.saveUserState(token, savedState));
    } catch (err) {
      return handleAuthError(res, err);
    }
  });

  app.post('/api/counsellor', async (req, res) => {
    const body = (req.body ?? {}) as CounsellorPayload;
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message) {
      return res.status(400).json({
        error: 'Please enter a question for the UniPath AI Counsellor.',
        code: 'INVALID_INPUT',
      });
    }

    const apiKey = getValidApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'UniPath AI Counsellor is running in local database mode because GEMINI_API_KEY is not configured in .env or environment variables.',
        code: 'GEMINI_KEY_MISSING',
      });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are UniPath AI Counsellor, an objective, honest university and scholarship advisor focused on Pakistan and international higher education.',
        'STRICT RULES:',
        '1. Never invent admission dates, closing merits, rankings, tuition fees, scholarship awards, or graduation statistics.',
        '2. Base specific institutional facts on the provided UniPath Database Context. Clearly mention when a metric is Not Disclosed or when figures come from 2025-2026 fee schedules.',
        '3. If verified data for a question is missing from the context, tell the student clearly and advise checking the official university or scholarship website.',
        '4. Never guarantee admission or scholarship approval. Clarify that Fit Score is an advisory guide and final eligibility is decided by each university or scholarship provider.',
        '5. If key student details (such as marks/percentage, desired degree, or annual budget) are missing or unclear, ask concise clarifying questions.',
        '6. When referencing universities or scholarships present in the context, include their exact short name or full name so the interface can link directly to them.',
        '',
        'STUDENT PROFILE CONTEXT:',
        JSON.stringify(body.profile ?? 'Not provided', null, 2),
        '',
        'UNIPATH DATABASE CONTEXT (RELEVANT UNIVERSITIES):',
        JSON.stringify(body.relevantUniversities ?? [], null, 2),
        '',
        'UNIPATH DATABASE CONTEXT (RELEVANT SCHOLARSHIPS):',
        JSON.stringify(body.relevantScholarships ?? [], null, 2),
      ].join('\n');

      const recentHistory = Array.isArray(body.history)
        ? body.history.slice(-8).map((h) => `${h.role === 'user' ? 'Student' : 'Counsellor'}: ${h.text}`)
        : [];

      const prompt =
        recentHistory.length > 0
          ? `Previous conversation:\n${recentHistory.join('\n')}\n\nStudent: ${message}`
          : message;

      const callGemini = () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });

      let response;
      try {
        response = await callGemini();
      } catch (firstErr: unknown) {
        const firstMsg = firstErr instanceof Error ? firstErr.message : '';
        if (firstMsg.includes('503') || firstMsg.includes('UNAVAILABLE')) {
          await new Promise((r) => setTimeout(r, 1200));
          response = await callGemini();
        } else {
          throw firstErr;
        }
      }

      const replyText = response.text?.trim();
      if (!replyText) {
        return res.status(502).json({
          error: 'The AI model returned an empty response. Please try asking again.',
          code: 'EMPTY_RESPONSE',
        });
      }

      return res.json({ reply: replyText });
    } catch (err: unknown) {
      const rawMessage = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('Gemini counsellor error:', rawMessage);

      let readableMessage = rawMessage;
      if (rawMessage.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(rawMessage) as { error?: { message?: string } };
          if (parsed?.error?.message) {
            readableMessage = parsed.error.message;
          }
        } catch {
          // keep rawMessage if JSON parsing fails
        }
      }

      const isQuota = rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED');
      const isAuth = rawMessage.includes('403') || rawMessage.includes('400') || rawMessage.includes('API_KEY');
      const isBusy = rawMessage.includes('503') || rawMessage.includes('UNAVAILABLE');
      return res.status(isQuota ? 429 : isAuth ? 403 : isBusy ? 503 : 502).json({
        error: isQuota
          ? 'Gemini API quota was exceeded. Please try again later or check your API billing tier.'
          : isAuth
          ? 'Gemini API authentication failed. Please verify GEMINI_API_KEY in your .env file or environment settings.'
          : isBusy
          ? 'Gemini AI service is temporarily experiencing high demand. Please try again in a moment.'
          : `Unable to reach UniPath AI Counsellor: ${readableMessage}`,
        code: isQuota ? 'QUOTA_EXCEEDED' : isAuth ? 'AUTH_ERROR' : isBusy ? 'SERVICE_BUSY' : 'UPSTREAM_ERROR',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const hasGmailEnv = Boolean(process.env.EMAIL_USER?.trim() && process.env.EMAIL_PASS?.trim());
    console.log(
      `UniPath server running at http://localhost:${PORT} (${isProd ? 'production' : 'development'}) | Gmail SMTP env: ${hasGmailEnv ? 'configured' : 'missing'}`
    );
  });
}

startServer();