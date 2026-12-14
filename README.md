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

Use **Viewer settings** to change the background color, show wireframe, or enable auto-rotation. **Reset camera** restores the fitted view. **Reset settings** restores the light gray background (`#E5E7EB`) and turns off wireframe and auto-rotation.

The bundled [Avocado sample model](frontend/public/models/Avocado.glb) was created by Microsoft and is distributed under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). The GLB is included as downloaded from the [Khronos glTF Sample Assets collection](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Avocado).

The preview expects standard GLB or glTF 2.0 assets without optional Draco or Meshopt decoding. Uploaded glTF assets must embed their resources.

Backend

```powershell
Set-Location backend
npm.cmd ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Set `MONGODB_URI` in `backend/.env` to your MongoDB connection string, then run `npm.cmd run dev`. For a local MongoDB instance without authentication, use `mongodb://127.0.0.1:27017/renderstudio3d`. The HTTP server starts after Mongoose connects. Process environment variables take precedence over the file.

Run `Invoke-RestMethod http://localhost:5000/api/health` in another terminal. It should return `success: true` and `message: API is running`. This endpoint checks HTTP liveness.

The example configures port 5000 and allows browser requests from `http://localhost:5173`. Set `CLIENT_URL` to a comma-separated list for multiple frontend origins. Set `PUBLIC_BASE_URL` to the externally accessible backend URL so upload responses link to the correct host.

### Connect the viewer

The frontend defaults to `http://localhost:5000`. For a different backend, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` to its base URL, without `/api`. Restart Vite after changing it.

Choose or drop a model file, then select **Upload model**. Use **Save settings** to save the current model, background color, and wireframe mode. Refresh the page and select **Restore** on a saved configuration to load it. If a model can no longer be fetched or opened, the viewer keeps the current model and settings and displays the reason.

### Workspace tools

- **Material color** tints supported mesh materials while keeping their textures. **Reset material** restores the original colors. Wireframe and tint can be used together.
- **Studio lighting** adds reflections from the bundled 1K Studio Small 03 HDRI by Greg Zaal. The canvas keeps its selected background, and standard lights remain available if the HDRI fails. [Poly Haven asset and CC0 license](https://polyhaven.com/a/studio_small_03)
- **Annotations** attach a short label to a model surface. Enter a label and click the surface, or center a surface and select **Place at center**. Remove labels from the list below the viewport. Annotations belong to the current preview and clear when another model is loaded.
- **Fullscreen** uses the browser's Fullscreen API when available and otherwise expands the viewport within the browser window. Use **Exit fullscreen** or Escape to return to the workspace.

The saved configuration API stores the model, background color, and wireframe mode. Material tint, studio lighting, and annotations are session tools.

## Upload API

Send one file as the `model` field of a multipart POST to `/api/models/upload`. The limit is 25 MB (26,214,400 bytes). The server accepts glTF 2.0 model files with embedded resources. Export standalone `.gltf` files with embedded data URIs, or export a `.glb` with packed resources. Files that refer to external buffers or textures are rejected.

From the project root in PowerShell, with the backend running, upload the bundled sample and check the returned URL:

```powershell
$upload = curl.exe -fsS -F "model=@frontend/public/models/Avocado.glb" http://localhost:5000/api/models/upload | ConvertFrom-Json
$upload.data
curl.exe -I $upload.data.url
```

Expect HTTP 201 with the generated filename, sanitized original name, size in bytes, and public URL. The URL should return HTTP 200 with `Content-Type: model/gltf-binary` for the sample, or `model/gltf+json` for a glTF upload. Use `curl.exe -i -F "model=@README.md" http://localhost:5000/api/models/upload` from the project root to verify HTTP 415. Invalid or missing models return HTTP 400, and files over the limit return HTTP 413.

The upload endpoint allows 10 attempts per minute per IP and returns HTTP 429 with `Retry-After` when exceeded. The counters are in memory per backend instance. If the API runs behind a reverse proxy, configure `TRUST_PROXY_HOPS` only when the trusted hop count is known and the proxy chain controls forwarded headers.

Uploads are public and stored on the backend filesystem. `UPLOAD_DIR` defaults to `backend/uploads`. Ephemeral hosting storage can lose uploads on restarts or redeploys. For durable hosted storage, mount a persistent disk and set `UPLOAD_DIR` to a directory on that disk. Local uploads are not shared across backend instances.

## Viewer settings API

`POST /api/settings` takes a JSON object and returns HTTP 201 with the saved configuration under `data`. Provide `backgroundColor` as a three- or six-digit RGB hex color with a leading `#`, and `wireframe` as a JSON boolean. Colors are stored as uppercase six-digit hex. Optional `name` must be 1–100 characters after trimming. Optional `modelUrl` must be `/models/Avocado.glb` or the public URL returned by the upload endpoint. Unknown fields and invalid values return HTTP 400.

`GET /api/settings` returns up to 50 records, newest first, under `data`. A database with no saved settings returns `data: []`. Each record includes MongoDB's `_id` and Mongoose-managed `createdAt` and `updatedAt` timestamps.

```powershell
$settings = @{
    name = 'Avocado preview'
    backgroundColor = '#E5E7EB'
    wireframe = $false
    modelUrl = '/models/Avocado.glb'
} | ConvertTo-Json
Invoke-RestMethod http://localhost:5000/api/settings -Method Post -ContentType 'application/json' -Body $settings
(Invoke-RestMethod http://localhost:5000/api/settings).data
```

Restart the backend with the same `MONGODB_URI` and repeat the GET to check persistence.

## Build and lint

Run `npm.cmd run lint` inside each application. In `frontend`, run `npm.cmd run build` to generate `dist/` and `npm.cmd run preview` to serve that build locally at http://localhost:4173. In `backend`, run `npm.cmd start` to start Express without watch mode.

See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) for the remaining phases.
