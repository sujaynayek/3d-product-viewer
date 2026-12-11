import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

export function createApp({ corsOrigin }) {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: corsOrigin }));

  app.get('/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  return app;
}
