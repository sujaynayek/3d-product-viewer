import { Router } from 'express';

const healthRoutes = Router();

healthRoutes.get('/health', (_request, response) => {
  response.json({ success: true, message: 'API is running' });
});

export default healthRoutes;
