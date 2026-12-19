import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { formatMysqlError } from './db.js';
import { applicationsRouter } from './routes/applications.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  const allowAllOrigins = config.corsOrigins.includes('*');
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowAllOrigins || config.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
      },
    }),
  );

  app.use(express.json({ limit: '2mb' }));

  app.use('/api', applicationsRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use((err, _req, res, _next) => {
    const message = formatMysqlError(err);
    res.status(500).json({ error: message });
  });

  return app;
}
