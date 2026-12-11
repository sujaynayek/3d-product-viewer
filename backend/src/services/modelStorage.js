import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { open, rename, rm } from 'node:fs/promises';
import { extname, join, win32 } from 'node:path';
import { pipeline } from 'node:stream/promises';

export const publicModelPathPattern = /^\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.gl(?:b|tf)$/;

export const modelContentTypes = {
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
};

export function sanitizeModelName(name) {
  const basename = win32.basename(name).replace(/[\p{Cc}\p{Cf}<>:"|?*]/gu, '_');
  const extension = extname(basename);
  return basename.slice(0, basename.length - extension.length).slice(0, 180) + extension;
}

/**
 * Stage Multer writes privately, then publish a validated file by moving it
 * within the same filesystem. Only server-generated filenames reach disk.
 */
export function createModelStorage(directory) {
  const stagingDirectory = join(directory, '.pending');
  mkdirSync(stagingDirectory, { recursive: true, mode: 0o700 });

  async function discard(file) {
    await rm(file.path, { force: true });
  }

  async function stage(file) {
    const filename = randomUUID() + extname(file.originalname).toLowerCase();
    const path = join(stagingDirectory, filename);
    const handle = await open(path, 'wx', 0o600);
    const output = handle.createWriteStream();

    try {
      await pipeline(file.stream, output);
      return { filename, path, size: output.bytesWritten };
    } catch (error) {
      // Multer removes completed files. A failed write needs cleanup here.
      await discard({ path });
      throw error;
    }
  }

  return {
    directory,
    engine: {
      _handleFile(_request, file, callback) {
        stage(file).then((stored) => callback(null, stored), callback);
      },
      _removeFile(_request, file, callback) {
        discard(file).then(() => callback(null), callback);
      },
    },
    discard,
    publish(file) {
      return rename(file.path, join(directory, file.filename));
    },
  };
}
