import 'dotenv/config';
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const app = createApp({ corsOrigin });
app.listen(port, (error) => {
  if (error) {
    console.error('Unable to start the backend:', error.message);
    process.exitCode = 1;
    return;
  }

  console.log(`RenderStudio 3D backend listening on port ${port}`);
});
