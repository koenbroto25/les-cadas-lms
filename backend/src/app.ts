import express from 'express';
import helmet from 'helmet';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import rateLimit from 'express-rate-limit';
import { checkDatabase } from './db';
import { authRouter } from './auth';
import { adminRouter } from './admin';
import { learningRouter } from './learning';
import { catalogRouter } from './catalog';
import { teacherRouter } from './teacher';
import { sameOriginMutationGuard } from './origin-guard';
import { xapiRouter } from './xapi';
import { guardianRouter } from './guardian';
import { ownerRouter } from './owner';
import { financeRouter } from './finance';
import { safeErrorLog } from './error-logging';

export const app = express();
// Vercel terminates TLS and forwards the original client address. Trust the
// single platform proxy so express-rate-limit can safely key requests by IP.
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use('/api', sameOriginMutationGuard);

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok', service: 'les-cadas-api' });
});

app.get('/api/ready', async (_request, response) => {
  try {
    const database = await checkDatabase();
    if (!database) return response.status(503).json({ status: 'not_ready', database: 'not_configured' });
    return response.status(200).json({ status: 'ready', database: 'connected' });
  } catch {
    return response.status(503).json({ status: 'not_ready', database: 'unavailable' });
  }
});

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false });
const adminBootstrapLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false });
const adminRecoveryLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 3, standardHeaders: 'draft-7', legacyHeaders: false });
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth/admin/bootstrap', adminBootstrapLimiter);
app.use('/api/auth/owner/bootstrap', adminBootstrapLimiter);
app.use('/api/auth/admin/password/forgot', adminRecoveryLimiter);
app.use('/api/auth/admin/password/reset', adminRecoveryLimiter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/admin', catalogRouter);
app.use('/api/teacher', teacherRouter);
app.use('/api/student', xapiRouter);
app.use('/api/guardian', guardianRouter);
app.use('/api/owner', ownerRouter);
app.use('/api/finance', financeRouter);
app.use('/api', learningRouter);

// Vercel serves frontend/dist as static output; its serverless function handles API routes only.
if (process.env.NODE_ENV === 'production' && process.env.VERCEL !== '1') {
  const frontendDist = resolve(__dirname, '../../frontend/dist');
  const indexFile = join(frontendDist, 'index.html');
  if (!existsSync(indexFile)) throw new Error('Production frontend build is missing. Run the workspace build before starting the server.');
  app.use(express.static(frontendDist, { index: false }));
  app.get(new RegExp('^/(?!api(?:/|$)).*'), (_request, response) => response.sendFile(indexFile));
}

app.use((_request, response) => response.status(404).json({ error: 'not_found' }));
app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  process.stderr.write(safeErrorLog(error) + '\n');
  response.status(500).json({ error: 'internal_server_error' });
});
