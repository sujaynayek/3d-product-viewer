import { Canvas } from '@react-three/fiber';
import { Maximize, Minimize, RotateCcw, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Raycaster, Vector2, WebGLRenderer } from 'three';
import { AnnotationControls, AnnotationMarkers, getAnnotationPosition } from './Annotations.jsx';
import CameraControls from './CameraControls.jsx';
import Model from './Model.jsx';
import StudioLighting from './StudioLighting.jsx';
import ViewerErrorBoundary from './ViewerErrorBoundary.jsx';

class WebGLUnavailableError extends Error {}

const camera = { fov: 40, near: 0.01, position: [0, 0, 4] };
const pixelRatio = [1, 2];
const webGLMessage = 'WebGL 2 is unavailable. Enable graphics acceleration or try a browser with WebGL 2 support.';

function createRenderer(options) {
  try {
    return new WebGLRenderer(options);
  } catch (cause) {
    throw new WebGLUnavailableError('Could not start WebGL 2.', { cause });
  }
}

export default function ProductViewer({ model, status, settings, onSettingChange }) {
  const [cameraReset, setCameraReset] = useState(0);
  const [lightingStatus, setLightingStatus] = useState('');
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const fullscreen = nativeFullscreen || expanded;
  const [annotations, setAnnotations] = useState(null);
  const workspace = useRef(null);
  const viewCamera = useRef(null);
  const nextAnnotationId = useRef(0);
  const modelId = model?.scene.uuid;
  const activeAnnotations = annotations?.modelId === modelId ? annotations : null;
  const items = activeAnnotations?.items ?? [];
  const label = activeAnnotations?.label ?? '';

  function updateAnnotations(changes) {
    setAnnotations((previous) => ({
      ...(previous?.modelId === modelId ? previous : { modelId, items: [], label: '', error: '' }),
      ...changes,
    }));
  }

  function addAnnotation(hit, ray) {
    const point = getAnnotationPosition(hit, ray);
    const id = nextAnnotationId.current++;
    updateAnnotations({ label: '', error: '', items: [...items, { id, label: label.trim(), position: point }] });
  }

  function placeAtCenter() {
    if (!model || !viewCamera.current || !label.trim()) return;
    const raycaster = new Raycaster();
    raycaster.setFromCamera(new Vector2(), viewCamera.current);
    const hit = raycaster.intersectObject(model.scene, true).find((result) => result.object.isMesh && result.face);
    if (hit) addAnnotation(hit, raycaster.ray);
    else updateAnnotations({ error: 'Center the camera on a model surface and try again.' });
  }

  useEffect(() => {
    function syncFullscreen() {
      setNativeFullscreen(document.fullscreenElement === workspace.current);
    }
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function exitOnEscape(event) {
      if (event.key === 'Escape') setExpanded(false);
    }
    document.addEventListener('keydown', exitOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', exitOnEscape);
    };
  }, [expanded]);

  async function toggleFullscreen() {
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (document.fullscreenElement === workspace.current) {
      await document.exitFullscreen();
      return;
    }
    try {
      if (document.fullscreenEnabled) {
        await workspace.current.requestFullscreen();
        return;
      }
    } catch {
      // Embedded or restricted browser windows can deny native fullscreen.
    }
    setExpanded(true);
  }

  return (
    <section ref={workspace} aria-label={`${model?.name || 'Model'} 3D viewer`}
      className={`flex min-w-0 flex-col overflow-hidden border border-zinc-800 bg-[#191a22] shadow-xl fullscreen:rounded-none ${expanded ? 'fixed inset-0 z-50' : 'rounded-2xl'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 px-3 py-3 sm:px-4">
        <h2 className="text-sm font-semibold">3D viewport</h2>
        <div role="group" aria-label="Camera controls" className="flex min-w-0 flex-wrap gap-2">
          <button type="button" className="studio-button" onClick={() => setCameraReset((current) => current + 1)}>
            <RotateCcw size={15} aria-hidden="true" /> Reset camera
          </button>
          <button type="button" className="studio-button aria-pressed:border-indigo-300 aria-pressed:text-indigo-200"
            aria-pressed={settings.autoRotate} onClick={() => onSettingChange('autoRotate', !settings.autoRotate)}>
            <RotateCw size={15} aria-hidden="true" /> Auto-rotate
          </button>
            <button type="button" className="studio-button" onClick={toggleFullscreen}>
              {fullscreen ? <Minimize size={15} aria-hidden="true" /> : <Maximize size={15} aria-hidden="true" />}
              {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            </button>
        </div>
      </div>
      <div className={`relative min-h-0 ${fullscreen ? 'flex-1' : 'h-[clamp(19rem,67svh,49rem)]'}`} style={{ backgroundColor: settings.backgroundColor }}>
        <ViewerErrorBoundary resetKey={model?.scene.uuid} fallback={(error) => (
          <div className="absolute inset-0 grid place-items-center p-5">
            <p role="alert" className="max-w-md rounded-lg bg-zinc-950 p-4 text-center text-sm">
              {error instanceof WebGLUnavailableError ? webGLMessage : 'Could not render this preview. Try another model or reload.'}
            </p>
          </div>
        )}>
          <Canvas camera={camera} dpr={pixelRatio} frameloop={settings.autoRotate ? 'always' : 'demand'}
            gl={createRenderer} onCreated={({ camera: activeCamera }) => { viewCamera.current = activeCamera; }}
            fallback={<p role="alert" className="bg-zinc-950 p-4">{webGLMessage}</p>}>
            <color attach="background" args={[settings.backgroundColor]} />
            <ambientLight intensity={1.1} />
            <directionalLight position={[3, 5, 4]} intensity={2.2} />
            <CameraControls key={`${model?.scene.uuid}:${cameraReset}`} autoRotate={settings.autoRotate} />
            {settings.studioLighting && <StudioLighting onStatus={setLightingStatus} />}
            {model && <Model key={modelId} model={model} wireframe={settings.wireframe} materialColor={settings.materialColor}
              onSurfaceClick={label.trim() ? (event) => {
                if (event.delta > 4 || !event.object.isMesh || !event.face) return;
                event.stopPropagation();
                addAnnotation(event, event.ray);
              } : undefined} />}
            <AnnotationMarkers items={items} />
          </Canvas>
        </ViewerErrorBoundary>
      </div>
      <div className="space-y-1 px-4 py-3 text-xs text-zinc-300">
        <p>Drag to rotate · Scroll or pinch to zoom · Right-drag or two-finger drag to pan</p>
        {status.message && <p role={status.phase === 'error' ? 'alert' : 'status'} className={status.phase === 'error' ? 'text-rose-300' : 'text-indigo-200'}>{status.message}</p>}
        {settings.studioLighting && <p role="status">{lightingStatus || 'Loading studio lighting…'}</p>}
        {expanded && <p role="status">Expanded to the browser window.</p>}
      </div>
      {model && <AnnotationControls items={items} label={label} error={activeAnnotations?.error}
        onLabelChange={(value) => updateAnnotations({ label: value, error: '' })}
        onPlaceAtCenter={placeAtCenter}
        onRemove={(id) => updateAnnotations({ items: items.filter((item) => item.id !== id) })} />}
    </section>
  );
}
