import { Upload } from 'lucide-react';
import { useState } from 'react';

const maxFileSize = 25 * 1024 * 1024;

export default function ModelUpload({ busy, status, onUpload }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  function selectFile(files) {
    if (busy || !files?.length) return;

    const selected = files[0];
    let message = '';
    if (files.length !== 1) message = 'Choose one model at a time.';
    else if (!/\.(glb|gltf)$/i.test(selected.name)) message = 'Choose a .glb or .gltf file.';
    else if (selected.size === 0) message = 'The selected file is empty.';
    else if (selected.size > maxFileSize) message = 'Choose a file that is 25 MB or smaller.';

    setFile(message ? null : selected);
    setError(message);
  }

  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900 p-4" aria-labelledby="upload-heading">
      <h2 id="upload-heading" className="font-semibold">Upload model</h2>
      <div
        className={`mt-3 rounded-lg border border-dashed p-4 text-center ${dragging ? 'border-sky-400 bg-sky-950' : 'border-slate-600'}`}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = busy ? 'none' : 'copy';
          if (!busy) setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
            setDragging(false);
          }
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          selectFile(event.dataTransfer.files);
        }}
      >
        <Upload className="mx-auto mb-2 size-5 text-sky-300" aria-hidden="true" />
        <label className="inline-block rounded-md bg-slate-800 px-3 py-2 text-sm font-medium hover:bg-slate-700 focus-within:ring-2 focus-within:ring-sky-400 has-disabled:opacity-50">
          Choose model file
          <input
            type="file"
            accept=".glb,.gltf"
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              selectFile(event.target.files);
              event.target.value = '';
            }}
          />
        </label>
        <p className="mt-2 text-xs text-slate-400">Or drop a GLB or self-contained glTF here, up to 25 MB.</p>
      </div>
      {file && <p className="mt-3 break-all text-sm text-slate-200">{file.name}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
      {status.phase === 'uploading' && (
        <div className="mt-3 text-sm text-slate-300">
          <span>{status.percent}%</span>
          <progress className="mt-1 block h-2 w-full accent-sky-400" max="100" value={status.percent} aria-label="Upload progress" />
        </div>
      )}
      <button
        type="button"
        disabled={!file || busy}
        onClick={() => onUpload(file)}
        className="mt-3 w-full rounded-lg bg-sky-300 px-3 py-2 text-sm font-semibold text-slate-950 enabled:hover:bg-sky-200 disabled:opacity-50"
      >
        {status.phase === 'uploading' ? 'Uploading…' : 'Upload model'}
      </button>
    </section>
  );
}
