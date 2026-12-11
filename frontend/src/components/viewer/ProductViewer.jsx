import { Canvas } from '@react-three/fiber';
import { Suspense, useState } from 'react';
import { WebGLRenderer } from 'three';
import useViewerSettings from '../../hooks/useViewerSettings.js';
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

function ViewerScene({ modelUrl, settings, cameraReset }) {
  const [isReady, setReady] = useState(false);

  return (
    <>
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
        {/* Remount just the controls to clear any remaining damping or pan state. */}
        <CameraControls key={cameraReset} autoRotate={settings.autoRotate} />
        <Suspense fallback={null}>
          <Model url={modelUrl} onReady={setReady} wireframe={settings.wireframe} />
        </Suspense>
      </Canvas>
      {!isReady && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <p role="status" className={messageClass}>Loading model…</p>
        </div>
      )}
    </>
  );
}

/**
 * Render an interactive preview for a GLB or GLTF URL.
 * @param {{modelUrl: string, modelName?: string}} props
 */
export default function ProductViewer({ modelUrl, modelName = '3D model' }) {
  const { settings, updateSetting, resetSettings } = useViewerSettings();
  const [cameraReset, setCameraReset] = useState(0);

  return (
    <>
      <section
        aria-label={`${modelName} 3D viewer`}
        className="relative h-[clamp(18rem,65svh,38rem)] overflow-hidden rounded-2xl border border-slate-700"
        style={{ backgroundColor: settings.backgroundColor }}
      >
        <ViewerErrorBoundary
          key={modelUrl}
          fallback={(error) => (
            <div className="absolute inset-0 grid place-items-center p-6">
              <p role="alert" className={messageClass}>
                {error instanceof WebGLUnavailableError
                  ? webGLMessage
                  : 'The model could not be displayed. Check the model URL or reload the page.'}
              </p>
            </div>
          )}
        >
          <ViewerScene modelUrl={modelUrl} settings={settings} cameraReset={cameraReset} />
        </ViewerErrorBoundary>
      </section>
      <ViewerControls
        settings={settings}
        onSettingChange={updateSetting}
        onResetCamera={() => setCameraReset((current) => current + 1)}
        onResetSettings={resetSettings}
      />
    </>
  );
}
