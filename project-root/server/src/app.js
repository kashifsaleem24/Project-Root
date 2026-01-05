import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import { authRouter } from './routes/auth.js';
import { tasksRouter } from './routes/tasks.js';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '64kb' }));
  app.use(morgan('dev'));

  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use('/auth', authRouter);
  app.use('/tasks', tasksRouter);

  app.use((err, _req, res, _next) => {
    const status = typeof err?.status === 'number' ? err.status : 500;
    const message = err?.message || 'Internal Server Error';
    res.status(status).json({ error: message });
  });

  return app;
}
