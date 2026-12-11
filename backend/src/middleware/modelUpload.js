import { extname } from 'node:path';
import multer from 'multer';
import { modelContentTypes, sanitizeModelName } from '../services/modelStorage.js';
import HttpError from '../utils/HttpError.js';

const multipartErrors = /^(Multipart: Boundary not found|Unexpected end of form|Unexpected end of file|Malformed part header)$/;

function uploadError(error) {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return new HttpError(413, 'Model files must be 25 MB or smaller.');
    }
    return new HttpError(400, 'Send exactly one file using the multipart field "model".');
  }

  if (multipartErrors.test(error.message)) {
    return new HttpError(400, 'Malformed multipart form data.');
  }
  return error;
}

export function createModelUpload(storage) {
  const parse = multer({
    storage,
    limits: { fileSize: 25 * 1024 * 1024, files: 1, fields: 0, parts: 1 },
    fileFilter(_request, file, callback) {
      file.originalname = sanitizeModelName(file.originalname);
      const extension = extname(file.originalname).toLowerCase();
      if (!Object.hasOwn(modelContentTypes, extension)) {
        return callback(new HttpError(415, 'Only .glb and .gltf model files are supported.'));
      }
      return callback(null, true);
    },
  }).single('model');

  return (request, response, next) => {
    if (!request.is('multipart/form-data')) {
      return next(new HttpError(400, 'Send a multipart/form-data file using the field "model".'));
    }
    return parse(request, response, (error) => {
      if (error && (response.destroyed || (request.destroyed && !request.complete))) return;
      next(error ? uploadError(error) : undefined);
    });
  };
}
