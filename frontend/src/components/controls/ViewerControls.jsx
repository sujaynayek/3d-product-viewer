const buttonClass = 'rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium hover:bg-slate-700';

/**
 * Edit the visible viewer settings using standard keyboard-accessible controls.
 */
export default function ViewerControls({ settings, onSettingChange, onResetCamera, onResetSettings }) {
  return (
    <fieldset className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-slate-700 bg-slate-900 px-4 pb-4 pt-2 text-sm">
      <legend className="px-1 font-medium text-slate-200">Viewer settings</legend>
      <label className="flex items-center gap-2">
        Background color
        <input
          type="color"
          value={settings.backgroundColor.toLowerCase()}
          onChange={(event) => onSettingChange('backgroundColor', event.target.value.toUpperCase())}
          className="h-8 w-9 cursor-pointer rounded border border-slate-600 bg-slate-800 p-0.5"
        />
        <span className="font-mono tabular-nums text-slate-300">{settings.backgroundColor}</span>
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={settings.wireframe}
          onChange={(event) => onSettingChange('wireframe', event.target.checked)}
          className="size-4 accent-sky-400"
        />
        Wireframe
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={settings.autoRotate}
          onChange={(event) => onSettingChange('autoRotate', event.target.checked)}
          className="size-4 accent-sky-400"
        />
        Auto-rotate
      </label>
      <div className="flex flex-wrap gap-2 sm:ml-auto">
        <button type="button" onClick={onResetCamera} className={buttonClass}>Reset camera</button>
        <button type="button" onClick={onResetSettings} className={buttonClass}>Reset settings</button>
      </div>
    </fieldset>
  );
}
