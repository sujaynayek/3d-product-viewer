import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const envPath = fileURLToPath(new URL('../../.env', import.meta.url));
const backendDirectory = fileURLToPath(new URL('../../', import.meta.url));

function readHttpUrl(value, name) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must contain a valid HTTP or HTTPS URL.`);
  }

  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error(`${name} must use HTTP or HTTPS without credentials, a query, or a fragment.`);
  }

  return url;
}

export function loadEnvironment() {
  const { error } = dotenv.config({ path: envPath, quiet: true });
  if (error && error.code !== 'ENOENT') {
    throw new Error('Unable to read backend/.env.');
  }

  const port = Number(process.env.PORT ?? 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  const nodeEnv = process.env.NODE_ENV ?? 'development';
  if (!['development', 'production', 'test'].includes(nodeEnv)) {
    throw new Error('NODE_ENV must be development, production, or test.');
  }

  const mongodbUri = process.env.MONGODB_URI?.trim();
  if (!mongodbUri) {
    throw new Error('MONGODB_URI is required. Set it in backend/.env or the process environment.');
  }
  if (!/^mongodb(?:\+srv)?:\/\//.test(mongodbUri)) {
    throw new Error('MONGODB_URI must begin with mongodb:// or mongodb+srv://.');
  }

  const allowedOrigins = (process.env.CLIENT_URL ?? 'http://localhost:5173').split(',').map((value) => {
    const url = readHttpUrl(value.trim(), 'CLIENT_URL');
    if (url.pathname !== '/') {
      throw new Error('CLIENT_URL must contain frontend origins without paths.');
    }
    return url.origin;
  });

  const publicBaseUrl = readHttpUrl(
    process.env.PUBLIC_BASE_URL ?? `http://localhost:${port}`,
    'PUBLIC_BASE_URL',
  ).href.replace(/\/$/, '');

  const uploadDirectory = resolve(backendDirectory, process.env.UPLOAD_DIR?.trim() || 'uploads');
  const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0);
  if (!Number.isSafeInteger(trustProxyHops) || trustProxyHops < 0) {
    throw new Error('TRUST_PROXY_HOPS must be a non-negative integer.');
  }

  return { port, nodeEnv, mongodbUri, allowedOrigins, publicBaseUrl, uploadDirectory, trustProxyHops };
}
