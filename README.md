# RenderStudio 3D

A 3D product viewer for the Quleep technical hiring assignment. The frontend displays a bundled sample with orbit controls. The Express health endpoint is available independently.

## Local development

Use Node.js 22.13+ within the 22.x line, or Node.js 24.x. Start the applications in separate PowerShell terminals from the project root.

Frontend

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173 in a WebGL 2 browser. Drag to rotate, scroll or pinch to zoom, and right-drag or use a two-finger drag to pan.

Use **Viewer settings** to change the background color, show wireframe, or enable auto-rotation. **Reset camera** restores the fitted view. **Reset settings** restores the light gray background (`#E5E7EB`) and turns off wireframe and auto-rotation. Settings are held in memory for the current page session.

The bundled [Avocado sample model](frontend/public/models/Avocado.glb) was created by Microsoft and is distributed under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). The GLB is included as downloaded from the [Khronos glTF Sample Assets collection](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Avocado).

`ProductViewer` takes a `modelUrl` pointing to a GLB or glTF 2.0 file. If a glTF file references external buffers or textures, serve them under their declared relative paths. This phase expects standard glTF assets without optional Draco or Meshopt decoding.

Backend

```powershell
Set-Location backend
npm.cmd ci
npm.cmd run dev
```

Run `Invoke-RestMethod http://localhost:3000/health` in another terminal. The response should contain `status: ok`.

The defaults work without local environment files. To override them, copy the relevant app's `.env.example` to `.env` and edit it. If the frontend origin changes, set the backend's `CORS_ORIGIN` to match. MongoDB and upload settings are reserved for later phases.

## Build and lint

Run `npm.cmd run lint` inside each application. In `frontend`, run `npm.cmd run build` to generate `dist/` and `npm.cmd run preview` to serve that build locally at http://localhost:4173. In `backend`, run `npm.cmd start` to start Express without watch mode.

See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) for the remaining phases.
