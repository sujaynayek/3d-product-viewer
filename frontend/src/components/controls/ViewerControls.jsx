import { Paintbrush, RotateCcw, SlidersHorizontal, Sun } from 'lucide-react';

export default function ViewerControls({ model, settings, onSettingChange, onResetSettings }) {
  return (
    <section className="studio-panel space-y-4" aria-labelledby="appearance-heading">
      <h2 id="appearance-heading" className="studio-heading"><SlidersHorizontal size={17} aria-hidden="true" /> Appearance</h2>
      <label className="studio-row">
        Background color
        <span className="flex items-center gap-2">
          <input aria-label="Background color" className="studio-color" type="color" value={settings.backgroundColor}
            onChange={(event) => onSettingChange('backgroundColor', event.target.value.toUpperCase())} />
          <span className="font-mono text-xs text-zinc-400">{settings.backgroundColor}</span>
        </span>
      </label>
      <label className="studio-row">
        Wireframe
        <input type="checkbox" className="studio-check" checked={settings.wireframe}
          onChange={(event) => onSettingChange('wireframe', event.target.checked)} />
      </label>
      <label className="studio-row">
        <span className="flex items-center gap-2"><Sun size={15} aria-hidden="true" /> Studio lighting</span>
        <input type="checkbox" className="studio-check" checked={settings.studioLighting}
          onChange={(event) => onSettingChange('studioLighting', event.target.checked)} />
      </label>
      <div className="border-t border-zinc-800 pt-3">
        <label className="studio-row">
          <span className="flex items-center gap-2"><Paintbrush size={15} aria-hidden="true" /> Material color</span>
          <input type="color" className="studio-color" disabled={!model?.hasColorMaterials} value={settings.materialColor || '#ffffff'}
            onChange={(event) => onSettingChange('materialColor', event.target.value)} />
        </label>
        {model && !model.hasColorMaterials && <p className="mt-2 text-xs text-zinc-400">This model has no editable mesh colors.</p>}
        <button type="button" className="studio-button mt-2" disabled={!settings.materialColor}
          onClick={() => onSettingChange('materialColor', '')}>Reset material</button>
      </div>
      <button type="button" className="studio-button w-full justify-center" onClick={onResetSettings}>
        <RotateCcw size={15} aria-hidden="true" /> Reset settings
      </button>
    </section>
  );
}
