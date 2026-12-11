import { once } from 'node:events';
import { createServer } from 'node:http';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { loadEnvironment } from './config/env.js';

async function closeServer(server) {
  if (!server.listening) return;

  // Give active requests time to finish, then close any remaining connections.
  const deadline = setTimeout(() => server.closeAllConnections(), 10000);
  deadline.unref();
  try {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  } finally {
    clearTimeout(deadline);
  }
}

async function runServer() {
  const config = loadEnvironment();
  const server = createServer(createApp(config));
  let stopping = false;

  async function start() {
    await connectDatabase(config.mongodbUri);
    if (stopping) return;

    server.listen(config.port);
    await once(server, 'listening');
    console.log(`RenderStudio 3D backend listening on port ${config.port}`);
  }

  async function cleanup() {
    try {
      await closeServer(server);
    } finally {
      await disconnectDatabase();
    }
  }

  async function shutdown(signal) {
    if (stopping) return;
    stopping = true;
    console.log(`Shutting down after ${signal}`);

    // Wait for any in-progress connection attempt before closing Mongoose.
    await startup.catch(() => {});
    try {
      await cleanup();
    } catch {
      console.error('Could not finish backend shutdown cleanly.');
      process.exitCode = 1;
    }
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  const startup = start();

  try {
    await startup;
  } catch (error) {
    if (!stopping) await cleanup();
    if (error.code === 'EADDRINUSE') {
      throw new Error(`PORT ${config.port} is already in use.`);
    }
    throw error;
  }
}

try {
  await runServer();
} catch (error) {
  console.error('Unable to start the backend:', error.message);
  process.exitCode = 1;
}
