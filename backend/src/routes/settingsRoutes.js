import { Router } from 'express';
import { listSettings, saveSettings } from '../controllers/settingsController.js';
import { createViewerSettingsValidator } from '../middleware/validateViewerSettings.js';

export function createSettingsRoutes(publicBaseUrl) {
  const routes = Router();
  routes.get('/', listSettings);
  routes.post('/', createViewerSettingsValidator(publicBaseUrl), saveSettings);
  return routes;
}
