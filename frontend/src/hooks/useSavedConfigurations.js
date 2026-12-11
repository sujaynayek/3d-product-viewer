import { useCallback, useEffect, useRef, useState } from 'react';
import { describeApiError } from '../services/apiClient.js';
import { fetchViewerSettings, saveViewerSettings } from '../services/viewerApi.js';

export default function useSavedConfigurations() {
  const [list, setList] = useState({ phase: 'loading', items: [] });
  const [saveStatus, setSaveStatus] = useState({ phase: 'idle' });
  const listRequest = useRef(null);
  const saveRequest = useRef(null);

  const refresh = useCallback(async ({ replace = false } = {}) => {
    if (listRequest.current && !replace) return;
    listRequest.current?.abort();
    const controller = new AbortController();
    listRequest.current = controller;
    setList((current) => ({ phase: 'loading', items: current.items }));

    try {
      const items = await fetchViewerSettings(controller.signal);
      if (!controller.signal.aborted) setList({ phase: 'ready', items });
    } catch (error) {
      if (!controller.signal.aborted) {
        setList((current) => ({ phase: 'error', items: current.items, message: describeApiError(error) }));
      }
    } finally {
      if (listRequest.current === controller) listRequest.current = null;
    }
  }, []);

  useEffect(() => {
    void refresh();
    return () => {
      listRequest.current?.abort();
      listRequest.current = null;
      saveRequest.current?.abort();
    };
  }, [refresh]);

  async function save(settings) {
    if (saveRequest.current) return;
    const controller = new AbortController();
    saveRequest.current = controller;
    setSaveStatus({ phase: 'saving' });

    try {
      await saveViewerSettings(settings, controller.signal);
      if (controller.signal.aborted) return;
      await refresh({ replace: true });
      if (!controller.signal.aborted) setSaveStatus({ phase: 'success', message: 'Configuration saved.' });
    } catch (error) {
      if (!controller.signal.aborted) setSaveStatus({ phase: 'error', message: describeApiError(error) });
    } finally {
      if (saveRequest.current === controller) saveRequest.current = null;
    }
  }

  return { list, refresh, save, saveStatus };
}
