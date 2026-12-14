import { Box, Save } from 'lucide-react';
import ModelUpload from './components/controls/ModelUpload.jsx';
import ViewerControls from './components/controls/ViewerControls.jsx';
import SavedConfigurations from './components/settings/SavedConfigurations.jsx';
import ProductViewer from './components/viewer/ProductViewer.jsx';
import useModelPreview from './hooks/useModelPreview.js';
import useSavedConfigurations from './hooks/useSavedConfigurations.js';
import useViewerSettings from './hooks/useViewerSettings.js';

export default function App() {
  const { model, status, isBusy, upload, restore } = useModelPreview();
  const { settings, updateSetting, resetSettings, restoreSettings } = useViewerSettings();
  const { list, refresh, save, saveStatus } = useSavedConfigurations();

  function saveCurrentSettings() {
    if (!model || isBusy) return;
    void save({
      backgroundColor: settings.backgroundColor,
      wireframe: settings.wireframe,
      modelUrl: model.settingsUrl,
    });
  }

  return (
    <div className="min-h-screen bg-[#111217] text-zinc-100">
      <header className="border-b border-zinc-800 bg-[#17181f]">
        <div className="mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-indigo-500/15 text-indigo-300">
              <Box size={21} aria-hidden="true" />
            </span>
            <h1 className="text-lg font-semibold tracking-tight">RenderStudio <span className="text-indigo-300">3D</span></h1>
          </div>
          <div className="flex min-w-0 items-center gap-3">
            {model && <p className="max-w-40 truncate text-sm text-zinc-300 sm:max-w-64" title={model.name}>{model.name}</p>}
            <button type="button" className="studio-primary" disabled={!model || isBusy || saveStatus.phase === 'saving'} onClick={saveCurrentSettings}>
              <Save size={16} aria-hidden="true" />
              {saveStatus.phase === 'saving' ? 'Saving…' : 'Save settings'}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[100rem] px-4 py-5 sm:px-8 sm:py-7">
        {saveStatus.message && (
          <p className={`mb-4 text-sm ${saveStatus.phase === 'error' ? 'text-rose-300' : 'text-emerald-300'}`} role={saveStatus.phase === 'error' ? 'alert' : 'status'}>
            {saveStatus.message}
          </p>
        )}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <ProductViewer model={model} status={status} settings={settings} onSettingChange={updateSetting} />
          <aside className="grid min-w-0 gap-4" aria-label="Models and configurations">
            <ModelUpload busy={isBusy} status={status} onUpload={upload} />
            <ViewerControls model={model} settings={settings} onSettingChange={updateSetting} onResetSettings={resetSettings} />
            <SavedConfigurations
              list={list}
              onRefresh={refresh}
              onRestore={(configuration) => restore(configuration, () => restoreSettings(configuration))}
              restoringDisabled={isBusy}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
