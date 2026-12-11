import ModelUpload from './components/controls/ModelUpload.jsx';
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
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-slate-50 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-5 text-3xl font-semibold tracking-tight sm:text-4xl">RenderStudio 3D</h1>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="min-w-0">
            <ProductViewer
              model={model}
              status={status}
              settings={settings}
              onSettingChange={updateSetting}
              onResetSettings={resetSettings}
            />
            <p className="mt-3 text-sm text-slate-400">
              Drag to rotate · Scroll or pinch to zoom · Right-drag or two-finger drag to pan
            </p>
          </div>
          <aside className="grid min-w-0 gap-4" aria-label="Models and configurations">
            <ModelUpload busy={isBusy} status={status} onUpload={upload} />
            <SavedConfigurations
              list={list}
              saveStatus={saveStatus}
              canSave={Boolean(model) && !isBusy}
              onSave={saveCurrentSettings}
              onRefresh={refresh}
              onRestore={(configuration) => restore(configuration, () => restoreSettings(configuration))}
              restoringDisabled={isBusy}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}
