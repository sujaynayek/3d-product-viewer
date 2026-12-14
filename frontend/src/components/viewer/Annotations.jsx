import { Html } from '@react-three/drei';
import { MapPin, Trash2 } from 'lucide-react';
import { Matrix3, Vector3 } from 'three';

/**
 * Offset the hit above the surface to keep the marker visible above its mesh.
 */
export function getAnnotationPosition(hit, ray) {
  const normal = new Vector3().copy(hit.face.normal)
    .applyNormalMatrix(new Matrix3().getNormalMatrix(hit.object.matrixWorld));
  if (normal.dot(ray.direction) > 0) normal.negate();
  return hit.point.clone().addScaledVector(normal, 0.015).toArray();
}

export function AnnotationMarkers({ items }) {
  return items.map(({ id, label, position }) => (
    <Html key={id} position={position} center occlude style={{ pointerEvents: 'none' }}>
      <span aria-hidden="true" className="inline-flex max-w-48 items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-950 px-2 py-1 text-xs font-medium text-white shadow-md">
        <MapPin size={13} className="shrink-0" />
        <span className="truncate">{label}</span>
      </span>
    </Html>
  ));
}

export function AnnotationControls({ items, label, onLabelChange, onPlaceAtCenter, onRemove, error }) {
  const ready = Boolean(label.trim());
  return (
    <div className="border-t border-zinc-800 p-3 sm:px-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid min-w-0 max-w-full flex-1 gap-1 text-xs text-zinc-300">
          Annotation label
          <input type="text" maxLength={60} value={label} onChange={(event) => onLabelChange(event.target.value)}
            className="min-h-9 min-w-0 rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-sm text-zinc-100" />
        </label>
        <button type="button" className="studio-button" disabled={!ready} onClick={onPlaceAtCenter}>Place at center</button>
      </div>
      {ready && <p className="mt-2 text-xs text-indigo-200">Click the model or use Place at center to add this label.</p>}
      {error && <p role="alert" className="mt-2 text-xs text-rose-300">{error}</p>}
      {items.length > 0 && (
        <ul className="mt-2 max-h-36 divide-y divide-zinc-800 overflow-y-auto" aria-label="Model annotations">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-2 py-1">
              <span className="min-w-0 break-words text-sm">{item.label}</span>
              <button type="button" className="studio-button" aria-label={`Remove annotation ${item.label}`} onClick={() => onRemove(item.id)}>
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
