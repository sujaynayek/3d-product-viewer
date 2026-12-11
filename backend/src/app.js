import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFound } from './middleware/errorHandlers.js';
import healthRoutes from './routes/healthRoutes.js';
import { createModelRoutes, createPublicModelRoutes } from './routes/modelRoutes.js';
import { createSettingsRoutes } from './routes/settingsRoutes.js';
import { createModelStorage } from './services/modelStorage.js';

export function createApp({ allowedOrigins, publicBaseUrl, uploadDirectory, trustProxyHops = 0 }) {
  const app = express();
  const modelStorage = createModelStorage(uploadDirectory);
  app.disable('x-powered-by');
  if (trustProxyHops > 0) app.set('trust proxy', trustProxyHops);
  app.use(helmet());
  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', healthRoutes);
  app.use('/api/models', createModelRoutes(modelStorage, publicBaseUrl));
  app.use('/api/settings', createSettingsRoutes(publicBaseUrl));
  app.use('/uploads', createPublicModelRoutes(modelStorage.directory));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
