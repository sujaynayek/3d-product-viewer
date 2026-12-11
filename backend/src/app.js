import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFound } from './middleware/errorHandlers.js';
import healthRoutes from './routes/healthRoutes.js';

export function createApp({ allowedOrigins }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', healthRoutes);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
