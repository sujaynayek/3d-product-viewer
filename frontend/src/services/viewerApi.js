import apiClient from './apiClient.js';

function getData(response) {
  if (response.data?.success !== true) throw new Error('The backend returned an unexpected response.');
  return response.data.data;
}

export async function uploadModel(file, { signal, onProgress }) {
  const form = new FormData();
  form.append('model', file);

  const response = await apiClient.post('/api/models/upload', form, {
    signal,
    timeout: 120_000,
    onUploadProgress({ loaded, total }) {
      if (total) onProgress(Math.min(100, Math.round((loaded / total) * 100)));
    },
  });

  const model = getData(response);
  if (typeof model?.url !== 'string' || !model.url) {
    throw new Error('The backend did not return a model URL.');
  }
  return model;
}

export async function saveViewerSettings(settings, signal) {
  return getData(await apiClient.post('/api/settings', settings, { signal }));
}

export async function fetchViewerSettings(signal) {
  const settings = getData(await apiClient.get('/api/settings', { signal }));
  if (!Array.isArray(settings)) throw new Error('The backend returned an invalid settings list.');
  return settings;
}
