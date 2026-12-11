import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { TextDecoder } from 'node:util';
import validator from 'gltf-validator';
import HttpError from '../utils/HttpError.js';

const decoder = new TextDecoder('utf-8', { fatal: true });

function getGlbJson(bytes) {
  // The GLB header is 12 bytes and must be followed by a JSON chunk header.
  if (bytes.length < 20 || bytes.readUInt32LE(0) !== 0x46546c67) {
    throw new HttpError(400, 'Invalid GLB header.');
  }
  if (bytes.readUInt32LE(4) !== 2) {
    throw new HttpError(400, 'Only GLB version 2 is supported.');
  }

  const chunkLength = bytes.readUInt32LE(12);
  if (bytes.readUInt32LE(8) !== bytes.length
    || bytes.readUInt32LE(16) !== 0x4e4f534a
    || !chunkLength || chunkLength % 4 !== 0 || chunkLength > bytes.length - 20) {
    throw new HttpError(400, 'Invalid GLB length or JSON chunk.');
  }

  return bytes.subarray(20, 20 + chunkLength);
}

function parseModelJson(bytes) {
  let model;
  try {
    model = JSON.parse(decoder.decode(bytes));
  } catch {
    throw new HttpError(400, 'Invalid glTF JSON.');
  }

  if (model?.asset?.version !== '2.0') {
    throw new HttpError(400, 'A glTF 2.0 asset is required.');
  }
  if (!Array.isArray(model.meshes) || !model.meshes.length
    || !Array.isArray(model.scenes) || !model.scenes.length) {
    throw new HttpError(400, 'The model must contain a mesh and a scene.');
  }

  return model;
}

function checkResourceUris(model) {
  // Walk the parsed data iteratively so deeply nested JSON cannot overflow the stack.
  const pending = [model];
  while (pending.length) {
    const value = pending.pop();
    for (const key of Object.keys(value)) {
      if (key === 'extras') continue;
      const child = value[key];
      if ((key === 'uri' || key === 'schemaUri') && typeof child === 'string' && !/^data:/i.test(child)) {
        throw new HttpError(400, 'External model resources are unsupported. Embed all buffers and images.');
      }
      if (child !== null && typeof child === 'object') pending.push(child);
    }
  }
}

export async function validateModel(file) {
  const bytes = await readFile(file.path);
  const format = extname(file.filename) === '.glb' ? 'glb' : 'gltf';
  const model = parseModelJson(format === 'glb' ? getGlbJson(bytes) : bytes);
  checkResourceUris(model);

  let report;
  let requestedExternalResource = false;
  try {
    report = await validator.validateBytes(bytes, {
      format,
      maxIssues: 256,
      writeTimestamp: false,
      // Defense in depth: validation never resolves URLs or reads companion files.
      externalResourceFunction() {
        requestedExternalResource = true;
        return Promise.reject(new Error('External resources are unsupported.'));
      },
    });
  } catch (error) {
    // The validator rejects malformed assets with a string; unexpected failures remain server errors.
    if (typeof error !== 'string') throw error;
    throw new HttpError(400, 'Invalid glTF model content.');
  }

  if (requestedExternalResource) {
    throw new HttpError(400, 'External model resources are unsupported. Embed all buffers and images.');
  }
  if (report.issues.numErrors) {
    throw new HttpError(400, 'Invalid glTF model structure or embedded data.');
  }
  if (report.issues.truncated) {
    throw new HttpError(400, 'Model validation produced too many diagnostics. Re-export the model and try again.');
  }
}
