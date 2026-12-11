import { useState } from 'react';

const defaultSettings = {
  backgroundColor: '#E5E7EB',
  wireframe: false,
  autoRotate: false,
};

export default function useViewerSettings() {
  const [settings, setSettings] = useState(defaultSettings);

  function updateSetting(name, value) {
    setSettings((current) => ({ ...current, [name]: value }));
  }

  function resetSettings() {
    setSettings(defaultSettings);
  }

  return { settings, updateSetting, resetSettings };
}
