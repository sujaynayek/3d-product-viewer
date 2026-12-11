import ProductViewer from './components/viewer/ProductViewer.jsx';

const sampleModelUrl = `${import.meta.env.BASE_URL}models/Avocado.glb`;

export default function App() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-slate-50 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-5 text-3xl font-semibold tracking-tight sm:text-4xl">RenderStudio 3D</h1>
        <ProductViewer modelUrl={sampleModelUrl} modelName="Avocado" />
        <p className="mt-3 text-sm text-slate-400">
          Drag to rotate · Scroll or pinch to zoom · Right-drag or two-finger drag to pan
        </p>
      </div>
    </main>
  );
}
