import { Canvas } from '@react-three/fiber';
import { useState } from 'react';
import { WebGLRenderer } from 'three';
import ViewerControls from '../controls/ViewerControls.jsx';
import CameraControls from './CameraControls.jsx';
import Model from './Model.jsx';
import ViewerErrorBoundary from './ViewerErrorBoundary.jsx';

class WebGLUnavailableError extends Error {}

const camera = { fov: 40, near: 0.01, position: [0, 0, 4] };
const pixelRatio = [1, 2];
const messageClass = 'rounded-lg bg-slate-950/90 px-4 py-3 text-center text-sm text-slate-100';
const webGLMessage = 'WebGL 2 is unavailable. Enable graphics acceleration or open the viewer in a browser with WebGL 2 support.';

function createRenderer(options) {
  try {
    return new WebGLRenderer(options);
  } catch (cause) {
    throw new WebGLUnavailableError('Could not start WebGL 2.', { cause });
  }
}

function ViewerScene({ model, settings, cameraReset }) {
  return (
    <Canvas
      camera={camera}
      dpr={pixelRatio}
      frameloop={settings.autoRotate ? 'always' : 'demand'}
      gl={createRenderer}
      fallback={<p role="alert" className={messageClass}>{webGLMessage}</p>}
    >
      <color attach="background" args={[settings.backgroundColor]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      {/* Reset the orbit target and damping when a prepared model replaces the active scene. */}
      <CameraControls key={`${model?.scene.uuid}:${cameraReset}`} autoRotate={settings.autoRotate} />
      {model && <Model key={model.scene.uuid} model={model} wireframe={settings.wireframe} />}
    </Canvas>
  );
}

export default function ProductViewer({ model, status, settings, onSettingChange, onResetSettings }) {
  const [cameraReset, setCameraReset] = useState(0);

  return (
    <>
      <section
        aria-label={`${model?.name || 'Model'} 3D viewer`}
        className="relative h-[clamp(18rem,65svh,38rem)] overflow-hidden rounded-2xl border border-slate-700"
        style={{ backgroundColor: settings.backgroundColor }}
      >
        <ViewerErrorBoundary
          resetKey={model?.scene.uuid}
          fallback={(error) => (
            <div className="absolute inset-0 grid place-items-center p-6">
              <p role="alert" className={messageClass}>
                {error instanceof WebGLUnavailableError
                  ? webGLMessage
                  : 'The 3D view could not be rendered. Try another model or reload the page.'}
              </p>
            </div>
          )}
        >
          <ViewerScene model={model} settings={settings} cameraReset={cameraReset} />
        </ViewerErrorBoundary>
      </section>
      {status.message && (
        <p
          role={status.phase === 'error' ? 'alert' : 'status'}
          className={`mt-2 text-sm ${status.phase === 'error' ? 'text-rose-300' : 'text-slate-300'}`}
        >
          {status.message}
        </p>
      )}
      <ViewerControls
        settings={settings}
        onSettingChange={onSettingChange}
        onResetCamera={() => setCameraReset((current) => current + 1)}
        onResetSettings={onResetSettings}
      />
    </>
  );
}
