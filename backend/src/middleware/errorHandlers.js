import { STATUS_CODES } from 'node:http';
import HttpError from '../utils/HttpError.js';

export function notFound(_request, response) {
  response.status(404).json({ success: false, message: 'Route not found' });
}

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) return next(error);

  const status = error.status ?? error.statusCode;
  if (error instanceof HttpError && status >= 400 && status < 500) {
    return response.status(status).json({ success: false, message: error.message });
  }
  if (status === 400 && error.type === 'entity.parse.failed') {
    return response.status(400).json({ success: false, message: 'Invalid JSON request body' });
  }
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    return response.status(status).json({
      success: false,
      message: STATUS_CODES[status] ?? 'Request failed',
    });
  }

  console.error('Unhandled API error:', error.name);
  return response.status(500).json({ success: false, message: 'Internal server error' });
}
