import { MAX_SETTINGS_NAME_LENGTH, RGB_HEX_COLOR } from '../models/ViewerSettings.js';
import { publicModelPathPattern } from '../services/modelStorage.js';
import HttpError from '../utils/HttpError.js';

const allowedFields = new Set(['name', 'backgroundColor', 'wireframe', 'modelUrl']);
const defaultModelPaths = new Set(['/models/Avocado.glb']);

function validateSettings(body, uploadPrefix) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Send viewer settings as a JSON object.');
  }
  if (Object.keys(body).some((field) => !allowedFields.has(field))) {
    throw new HttpError(400, 'Viewer settings may only contain name, backgroundColor, wireframe, and modelUrl.');
  }

  const { name, backgroundColor, wireframe, modelUrl } = body;
  if (typeof backgroundColor !== 'string' || !RGB_HEX_COLOR.test(backgroundColor)) {
    throw new HttpError(400, 'backgroundColor must be a hexadecimal RGB color, such as #E5E7EB.');
  }
  if (typeof wireframe !== 'boolean') {
    throw new HttpError(400, 'wireframe must be a boolean.');
  }

  let color = backgroundColor.toUpperCase();
  if (color.length === 4) {
    color = '#' + [...color.slice(1)].map((digit) => digit.repeat(2)).join('');
  }
  const settings = { backgroundColor: color, wireframe };

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim() || name.trim().length > MAX_SETTINGS_NAME_LENGTH) {
      throw new HttpError(400, `name must be between 1 and ${MAX_SETTINGS_NAME_LENGTH} characters after trimming.`);
    }
    settings.name = name.trim();
  }

  if (modelUrl !== undefined) {
    // Match the exact public base and generated upload path without resolving
    // relative segments or making a network request.
    const valid = typeof modelUrl === 'string' && (
      defaultModelPaths.has(modelUrl) ||
      (modelUrl.startsWith(uploadPrefix) && publicModelPathPattern.test(modelUrl.slice(uploadPrefix.length)))
    );
    if (!valid) {
      throw new HttpError(400, 'modelUrl must be a supported default model path or a URL returned by the upload API.');
    }
    settings.modelUrl = modelUrl;
  }

  return settings;
}

export function createViewerSettingsValidator(publicBaseUrl) {
  const uploadPrefix = `${publicBaseUrl}/uploads`;

  return (request, response, next) => {
    response.locals.viewerSettings = validateSettings(request.body, uploadPrefix);
    next();
  };
}
