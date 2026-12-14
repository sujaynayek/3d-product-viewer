# RenderStudio 3D

A browser-based product visualization workspace built for the Quleep technical hiring assignment. Upload a 3D product, inspect its geometry, customize the view, and save a configuration to reopen later.

[GitHub repository](https://github.com/sujaynayek/3d-product-viewer) · [Live demo](https://3d-product-viewer-pi.vercel.app/) · [API health](https://threed-product-viewer-sgnt.onrender.com/api/health) · [Technical brief](docs/TECHNICAL_DOCUMENT.pdf) · [Submission checklist](docs/SUBMISSION_CHECKLIST.md)

## Features and stack

- The viewer loads GLB and glTF 2.0 models, fits the camera automatically, and supports orbit rotation, zoom and pan. Ambient and directional lights are always available.
- Choose or drop a local GLB or self-contained glTF. Upload progress, input validation and recovery from failed replacements keep the current preview usable.
- Change background color and wireframe mode, then save and restore the model URL and settings. MongoDB supplies creation and update timestamps.
- Bonus tools include material tint and reset, HDRI studio lighting, raycast annotations, auto-rotation, camera reset and fullscreen with an in-window fallback.

The frontend uses React, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei, Axios and Lucide. The API uses Node.js, Express, Mongoose, Multer, dotenv, CORS, Helmet, express-rate-limit and Khronos glTF Validator.

## Architecture

```mermaid
flowchart LR
  U["Browser · React and Three.js"]
  V["Vercel · Vite build and bundled assets"]
  R["Render · Express API"]
  D["MongoDB Atlas · Viewer settings"]
  F["Render filesystem · Validated model files"]
  V -->|HTML, JavaScript, sample assets| U
  U -->|Upload, save, list and fetch models| R
  R -->|Mongoose| D
  R -->|Stage, validate and publish| F
```

| Directory | Responsibility |
| --- | --- |
| `frontend/src/components/`, `hooks/`, `services/` | Viewport and controls, preview and configuration state, Axios and model loading |
| `frontend/public/models/` | Bundled sample and HDRI |
| `backend/src/` | Server lifecycle, configuration, routes, controllers, validation and persistence |
| `backend/uploads/` | Default runtime storage, ignored by Git |
| `docs/` | Technical brief and submission audit |

## Local setup

Use Node.js 22.13+ on the 22.x line or Node.js 24.x, npm, a WebGL 2 browser and a reachable MongoDB instance. Run each block from the repository root in a separate PowerShell terminal.

```powershell
Set-Location backend
npm.cmd ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
# Set MONGODB_URI in backend/.env, then start the API.
npm.cmd run dev
```

```powershell
Set-Location frontend
npm.cmd ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd run dev
```

Open `http://localhost:5173`. For an unauthenticated local MongoDB instance, use `mongodb://127.0.0.1:27017/renderstudio3d`. Keep credentials in ignored local files or the hosting provider's secret settings.

## Environment variables

| App | Variable | Value or purpose |
| --- | --- | --- |
| Frontend | `VITE_API_URL` | Backend base URL without `/api`. Defaults to `http://localhost:5000`. Public and embedded at build time. |
| Backend | `PORT` | HTTP port. Defaults to `5000` locally. Use Render's injected value in production. |
| Backend | `NODE_ENV` | Defaults to `development`. Set `production` on Render. |
| Backend | `MONGODB_URI` | Required. Use a server-only connection string with an explicit database name. |
| Backend | `CLIENT_URL` | Comma-separated exact frontend origins. Defaults to `http://localhost:5173`. |
| Backend | `PUBLIC_BASE_URL` | Externally reachable API base URL used to produce model links and validate saved model references. Defaults to the local API address. |
| Backend | `UPLOAD_DIR` | Relative to `backend/` or absolute. Defaults to `uploads`. |
| Backend | `TRUST_PROXY_HOPS` | Defaults to `0`. Configure a known trusted proxy depth if required for per-client upload rate limiting. |

## API

| Method and path | Request | Success |
| --- | --- | --- |
| `GET /api/health` | None | 200 with `{"success":true,"message":"API is running"}`. HTTP liveness. |
| `POST /api/models/upload` | Multipart field `model`, one GLB or self-contained glTF, up to 25 MiB | 201 with `data.filename`, `originalName`, `size` and `url`. |
| `GET /uploads/{filename}` | Generated filename | 200 with `model/gltf-binary` or `model/gltf+json`. |
| `POST /api/settings` | JSON `backgroundColor`, `wireframe`, optional `name` and `modelUrl` | 201 with the saved document and timestamps. |
| `GET /api/settings` | None | 200 with `data` containing up to 50 settings, newest first. Empty result is `[]`. |

Errors use `{"success":false,"message":"…"}`. Invalid inputs return 400. Oversized uploads return 413, unsupported extensions return 415, and uploads beyond the per-IP limit return 429. Colors accept three or six hexadecimal RGB digits with a leading `#`. Optional names are 1–100 characters after trimming. Model references may be the bundled path or a URL generated by the configured upload API.

```powershell
$api = 'http://localhost:5000'
$upload = curl.exe -fsS -F "model=@frontend/public/models/Avocado.glb" "$api/api/models/upload" | ConvertFrom-Json
curl.exe -I $upload.data.url
$body = @{ name = 'Sample preview'; backgroundColor = '#E5E7EB'; wireframe = $false; modelUrl = $upload.data.url } | ConvertTo-Json
Invoke-RestMethod "$api/api/settings" -Method Post -ContentType 'application/json' -Body $body
(Invoke-RestMethod "$api/api/settings").data
```

Illustrative save response using the bundled sample:

```json
{
  "success": true,
  "message": "Viewer settings saved",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "backgroundColor": "#E5E7EB",
    "wireframe": false,
    "modelUrl": "/models/Avocado.glb",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  }
}
```

## Verification and deployment

Run `npm.cmd run lint --prefix frontend`, `npm.cmd run lint --prefix backend` and `npm.cmd run build --prefix frontend`. With both apps running, exercise the PowerShell requests above. In the browser, upload, orbit, zoom, pan, change color and wireframe, save, refresh and restore. Verify that a rejected upload leaves the current model visible.

1. **Atlas:** Configure a database user scoped to the application database and authorize the Render service's connectivity. Store the new credential only in Render and your ignored local backend environment file. [Atlas connection guide](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)
2. **Render:** Use root `backend`, build command `npm ci`, start command `npm start`, and health path `/api/health`. Set `NODE_ENV=production`, `MONGODB_URI`, `CLIENT_URL=https://3d-product-viewer-pi.vercel.app`, and `PUBLIC_BASE_URL=https://threed-product-viewer-sgnt.onrender.com`. Keep the platform-managed port. [Render web services](https://render.com/docs/web-services)
3. **Vercel:** Use root `frontend`, Vite preset, install command `npm ci`, build command `npm run build`, and output directory `dist`. Set the Production variable `VITE_API_URL=https://threed-product-viewer-sgnt.onrender.com` before building. Apply a new build after changing this variable. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
4. **Hosted smoke test:** Open the live demo with DevTools. Confirm that settings requests go to Render and carry the exact Vercel origin. Upload the bundled sample, check that its returned HTTPS URL loads in the viewer, then save and restore the configuration after a refresh.

## Limitations and credits

- Render's default filesystem is ephemeral. A restart or redeploy can remove model binaries while Atlas retains their configuration records. If approved, mount a persistent disk and point `UPLOAD_DIR` to a directory on that mount. Object storage is another option and would require a storage adapter, serving policy, and migration plan. [Render persistent disks](https://render.com/docs/disks)
- Upload URLs are public. Upload limits are per process. The viewer requires WebGL 2 and supports standard uncompressed glTF assets. Standalone uploads must embed companion resources.
- The save API stores the model URL, background color and wireframe. Material tint, lighting, auto-rotation and annotations are preview-session controls.
- The Avocado sample is credited to Microsoft and distributed under CC0. [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Avocado)
- Studio Small 03 is a CC0 HDRI by Greg Zaal. [Poly Haven](https://polyhaven.com/a/studio_small_03)
