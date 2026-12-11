const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const buttonClass = 'rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium enabled:hover:bg-slate-700 disabled:opacity-50';

export default function SavedConfigurations({ list, saveStatus, canSave, onSave, onRestore, onRefresh, restoringDisabled }) {
  const saving = saveStatus.phase === 'saving';
  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900 p-4" aria-labelledby="saved-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="saved-heading" className="font-semibold">Saved configurations</h2>
        <button type="button" disabled={!canSave || saving} onClick={onSave} className={buttonClass}>
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>

      {saveStatus.message && (
        <p role={saveStatus.phase === 'error' ? 'alert' : 'status'} className="mt-3 text-sm text-slate-200">
          {saveStatus.message}
        </p>
      )}
      {list.phase === 'loading' && <p role="status" className="mt-3 text-sm text-slate-300">Loading saved configurations…</p>}
      {list.phase === 'error' && (
        <div className="mt-3 text-sm text-rose-300">
          <p role="alert">{list.message}</p>
          <button type="button" className={`mt-2 ${buttonClass}`} onClick={() => onRefresh()}>Retry loading</button>
        </div>
      )}
      {list.phase === 'ready' && !list.items.length && (
        <p className="mt-3 text-sm text-slate-400">No saved configurations yet.</p>
      )}

      {list.items.length > 0 && (
        <ul className="mt-3 max-h-80 divide-y divide-slate-700 overflow-y-auto">
          {list.items.map((item) => (
            <li key={item._id} className="flex items-center justify-between gap-2 py-3">
              <div className="min-w-0">
                <p className="break-words text-sm font-medium">{item.name || 'Configuration'}</p>
                <p className="text-xs text-slate-400">
                  {item.backgroundColor} · {item.wireframe ? 'Wireframe' : 'Solid'}
                </p>
                <time dateTime={item.createdAt} className="text-xs text-slate-400">{dateFormat.format(new Date(item.createdAt))}</time>
              </div>
              <button
                type="button"
                className={buttonClass}
                disabled={restoringDisabled}
                onClick={() => onRestore(item)}
              >
                Restore
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
