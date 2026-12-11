import { useEffect, useRef, useState } from 'react';
import { describeApiError } from '../services/apiClient.js';
import { loadViewerModel } from '../services/modelLoader.js';
import { uploadModel } from '../services/viewerApi.js';

const sample = {
  name: 'Avocado',
  url: `${import.meta.env.BASE_URL}models/Avocado.glb`,
  settingsUrl: '/models/Avocado.glb',
};
const sampleLoading = { phase: 'loading', message: 'Loading sample model…' };

export default function useModelPreview() {
  const [model, setModel] = useState(null);
  const [status, setStatus] = useState(sampleLoading);
  const operation = useRef(null);

  async function changeModel(resolveSource, successMessage, onCommit) {
    if (operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    const { signal } = controller;

    try {
      const source = await resolveSource(signal);
      signal.throwIfAborted();
      setStatus({ phase: 'loading', message: `Loading ${source.name}…` });
      const loaded = await loadViewerModel(source.url, signal);
      if (signal.aborted) {
        loaded.dispose();
        return;
      }

      // Keep the current model and viewer settings until the replacement is decoded and measured.
      setModel({ ...loaded, ...source });
      onCommit?.();
      setStatus({ phase: 'success', message: successMessage });
    } catch (error) {
      if (!signal.aborted) setStatus({ phase: 'error', message: describeApiError(error) });
    } finally {
      if (operation.current === controller) operation.current = null;
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    operation.current = controller;
    const { signal } = controller;

    loadViewerModel(sample.url, signal).then((loaded) => {
      if (signal.aborted) {
        loaded.dispose();
        return;
      }
      setModel({ ...loaded, ...sample });
      setStatus({ phase: 'ready' });
    }).catch((error) => {
      if (!signal.aborted) setStatus({ phase: 'error', message: describeApiError(error) });
    }).finally(() => {
      if (operation.current === controller) operation.current = null;
    });

    return () => {
      operation.current?.abort();
      operation.current = null;
    };
  }, []);

  useEffect(() => () => {
    model?.dispose();
  }, [model]);

  function upload(file) {
    if (operation.current) return;
    setStatus({ phase: 'uploading', message: `Uploading ${file.name}…`, percent: 0 });
    return changeModel(async (signal) => {
      const { url, originalName } = await uploadModel(file, {
        signal,
        onProgress(percent) {
          if (!signal.aborted) {
            setStatus({
              phase: 'uploading',
              message: percent === 100 ? 'Upload sent. Validating model…' : `Uploading ${file.name}…`,
              percent,
            });
          }
        },
      });
      return { name: originalName || file.name, url, settingsUrl: url };
    }, 'Model uploaded and ready to view.');
  }

  function restore(configuration, onCommit) {
    if (operation.current) return;
    setStatus({ phase: 'loading', message: 'Loading saved configuration…' });
    const url = configuration.modelUrl;
    const source = !url || url === sample.settingsUrl
      ? sample
      : { name: configuration.name || 'Saved model', url, settingsUrl: url };

    return changeModel(() => source, 'Saved configuration restored.', onCommit);
  }

  return { model, status, upload, restore, isBusy: status.phase === 'uploading' || status.phase === 'loading' };
}
