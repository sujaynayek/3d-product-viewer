import { Bookmark } from 'lucide-react';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function SavedConfigurations({ list, onRestore, onRefresh, restoringDisabled }) {
  return (
    <section className="studio-panel" aria-labelledby="saved-heading">
      <h2 id="saved-heading" className="studio-heading"><Bookmark size={17} aria-hidden="true" /> Saved configurations</h2>
      {list.phase === 'loading' && <p role="status" className="mt-3 text-sm text-indigo-200">Loading saved configurations…</p>}
      {list.phase === 'error' && (
        <div className="mt-3 text-sm text-rose-300">
          <p role="alert">{list.message}</p>
          <button type="button" className="studio-button mt-2" onClick={() => onRefresh()}>Retry loading</button>
        </div>
      )}
      {list.phase === 'ready' && !list.items.length && (
        <p className="mt-3 text-sm text-zinc-400">No saved configurations yet.</p>
      )}

      {list.items.length > 0 && (
        <ul className="mt-3 max-h-80 divide-y divide-zinc-800 overflow-y-auto">
          {list.items.map((item) => (
            <li key={item._id} className="flex items-center justify-between gap-2 py-3">
              <div className="min-w-0">
                <p className="break-words text-sm font-medium">{item.name || 'Configuration'}</p>
                <p className="text-xs text-zinc-400">
                  {item.backgroundColor} · {item.wireframe ? 'Wireframe' : 'Solid'}
                </p>
                <time dateTime={item.createdAt} className="text-xs text-zinc-400">{dateFormat.format(new Date(item.createdAt))}</time>
              </div>
              <button
                type="button"
                className="studio-button"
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
