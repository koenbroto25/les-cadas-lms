import express from 'express';
import { checkDatabase } from './db';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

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
