import { extname } from 'node:path';
import express, { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { createUploadModelController } from '../controllers/modelController.js';
import { createModelUpload } from '../middleware/modelUpload.js';
import { modelContentTypes, publicModelPathPattern } from '../services/modelStorage.js';

export function createModelRoutes(storage, publicBaseUrl) {
  const routes = Router();
  const uploadLimiter = rateLimit({
    windowMs: 60_000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many model upload attempts. Try again in a minute.' },
  });

  routes.post('/upload', uploadLimiter, createModelUpload(storage.engine), createUploadModelController(storage, publicBaseUrl));
  return routes;
}

export function createPublicModelRoutes(directory) {
  const routes = Router();
  const serve = express.static(directory, {
    index: false,
    redirect: false,
    setHeaders(response, filename) {
      response.setHeader('Content-Type', modelContentTypes[extname(filename)]);
      response.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  });

  // Public URLs are restricted to generated filenames. Staging and other files stay private.
  routes.use((request, response, next) => {
    if (!publicModelPathPattern.test(request.path)) return next();
    return serve(request, response, next);
  });
  return routes;
}
