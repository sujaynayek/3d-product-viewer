import { useState } from 'react';

const defaultSettings = {
  backgroundColor: '#E5E7EB',
  wireframe: false,
  autoRotate: false,
  materialColor: '',
  studioLighting: false,
};

export default function useViewerSettings() {
  const [settings, setSettings] = useState(defaultSettings);

  function updateSetting(name, value) {
    setSettings((current) => ({ ...current, [name]: value }));
  }

  function resetSettings() {
    setSettings(defaultSettings);
  }

  function restoreSettings({ backgroundColor, wireframe }) {
    setSettings((current) => ({ ...current, backgroundColor, wireframe }));
  }

  return { settings, updateSetting, resetSettings, restoreSettings };
}
