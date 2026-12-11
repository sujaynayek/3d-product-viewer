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
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Set `MONGODB_URI` in `backend/.env` to your MongoDB connection string, then run `npm.cmd run dev`. For a local MongoDB instance without authentication, use `mongodb://127.0.0.1:27017/renderstudio3d`. The HTTP server starts after Mongoose connects. Process environment variables take precedence over the file.

Run `Invoke-RestMethod http://localhost:5000/api/health` in another terminal. It should return `success: true` and `message: API is running`. This endpoint checks HTTP liveness.

The example configures port 5000 and allows browser requests from `http://localhost:5173`. Set `CLIENT_URL` to a comma-separated list for multiple frontend origins. `PUBLIC_BASE_URL` describes the externally accessible backend URL for future public asset URLs.

## Build and lint

Run `npm.cmd run lint` inside each application. In `frontend`, run `npm.cmd run build` to generate `dist/` and `npm.cmd run preview` to serve that build locally at http://localhost:4173. In `backend`, run `npm.cmd start` to start Express without watch mode.

See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) for the remaining phases.
