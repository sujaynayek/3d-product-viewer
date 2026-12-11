import { validateModel } from '../services/modelValidation.js';
import HttpError from '../utils/HttpError.js';

export function createUploadModelController(storage, publicBaseUrl) {
  return async (request, response) => {
    const file = request.file;
    if (!file) throw new HttpError(400, 'A model file is required in the multipart field "model".');

    let published = false;
    try {
      if (response.destroyed) return;
      await validateModel(file);
      if (response.destroyed) return;
      await storage.publish(file);
      published = true;
    } finally {
      if (!published) await storage.discard(file);
    }

    response.status(201).json({
      success: true,
      message: 'Model uploaded successfully',
      data: {
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        url: `${publicBaseUrl}/uploads/${file.filename}`,
      },
    });
  };
}
