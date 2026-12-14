# RenderStudio 3D
Quleep Full Stack Developer assignment (MERN + Three.js)

**Author** Sujay Nayek

## Project objective

RenderStudio 3D is a browser workspace for inspecting and presenting 3D products. Users can upload a model, explore it from different angles, customize the viewport and reopen a saved presentation.

## Implemented features

- **Inspect.** Load GLB or self-contained glTF 2.0 with an automatically fitted camera. Orbit, zoom and pan under ambient and directional lighting.
- **Customize.** Change the background and toggle wireframe. The workspace also supports material tint and reset, studio HDRI, camera reset, auto-rotation, fullscreen and removable surface annotations.
- **Save and restore.** Store the selected model URL, background color and wireframe preference in MongoDB. Failed model replacements leave the current preview visible.

## System architecture

```mermaid
flowchart LR
    V["Vercel / static build"] -->|HTML, JS and bundled assets| B["Browser / React + Three.js"]
    B -->|REST and model downloads| E["Render / Express"]
    E -->|Settings via Mongoose| M["MongoDB Atlas"]
    E -->|Validate, publish, serve| F["Render filesystem"]
```

The browser handles scene rendering and interaction. The API validates and publishes model binaries from local storage. MongoDB stores configuration documents and model URLs.

## Technology stack

**Frontend** React 19, Vite 7, Tailwind CSS 4, Three.js, React Three Fiber, Drei, Axios and Lucide. **Backend** Node.js, Express 5, Mongoose, Multer, Khronos glTF Validator, dotenv, CORS, Helmet and express-rate-limit. **Hosting** Vercel, Render and MongoDB Atlas.

<!-- pagebreak -->

# Technical implementation
## Source layout

| Location | Responsibility |
| --- | --- |
| frontend/src | React components, camera and scene, state hooks, Axios and model loading services |
| frontend/public/models | Bundled Avocado GLB and CC0 studio HDRI |
| backend/src | Startup, routes, controllers, middleware, storage, validation and Mongoose models |
| backend/uploads and docs | Default runtime upload directory and submission documentation |

## REST API

| Endpoint | Contract |
| --- | --- |
| GET /api/health | HTTP 200 with a liveness message |
| POST /api/models/upload | Multipart model field. HTTP 201 with filename, original name, byte size and public URL. |
| GET /uploads/{filename} | Serves a published model with its glTF media type |
| POST /api/settings | Validates and saves a configuration. Returns HTTP 201 with the stored document. |
| GET /api/settings | Returns up to 50 configurations, newest first. Empty results are an array. |

## Database and model pipeline

**ViewerSettings** stores an ObjectId, required backgroundColor (hex string) and wireframe (boolean), optional name and modelUrl, and Mongoose-managed createdAt and updatedAt dates. The compound index on createdAt and _id gives a deterministic newest-first list. The API validates fields before writing.

**Rendering.** GLTFLoader decodes a candidate, measures its bounds and normalizes it before the active scene changes. A React Three Fiber canvas renders with Drei OrbitControls. Bounding-sphere fitting accounts for viewport aspect ratio. Material edits clone materials and share texture references. The renderer disposes replaced models and owned resources.

**Upload integrity.** Multer stages one file privately, with a 25 MiB size limit. The server checks GLB headers, validates glTF 2.0 contents, rejects external dependencies and publishes only validated files under generated UUID names. The API returns consistent JSON errors and rate-limits uploads.

<!-- pagebreak -->

# Deployment and verification
## Setup and hosting

1. **Local.** Use Node.js 22.13+ within 22.x or Node.js 24.x, npm, MongoDB and a WebGL 2 browser. Run npm ci in frontend and backend. Copy each .env.example to .env and set MONGODB_URI in backend/.env. Run npm run dev in each app. Open localhost:5173. The default API port is 5000.
2. **Vercel.** Set the root to frontend, choose the Vite preset, build with npm run build and publish dist. Set VITE_API_URL to the Render base URL without /api before building.
3. **Render.** Set the root to backend. Build with npm ci and start with npm start. Use /api/health for liveness. Set NODE_ENV=production, CLIENT_URL to the Vercel origin and PUBLIC_BASE_URL to the Render base URL. Render supplies PORT.
4. **Atlas.** Give the app its own database user and configure network access for Render. Store MONGODB_URI as a server-side secret in Render. It is never needed by Vite.

## Verification

**Current checks.** Frontend and backend lint and the Vite production build passed. The hosted frontend returned HTTP 200 and embeds the Render API base. Render health and settings returned 200, and upload preflight returned 204 with the Vercel origin allowed. The hosted sample and HDRI returned 200. These checks were read-only. A live upload and save/restore were outside this check.

**Project integration checks.** The submission checklist records prior local Chrome tests for upload and settings restoration, model controls and HDRI fallback, plus a production-mode API start and settings persistence against local MongoDB.

## Known limitations

Render's default filesystem is temporary. Restarting or redeploying can remove uploaded binaries while Atlas retains their configuration records. A mounted persistent disk with UPLOAD_DIR set to that mount can preserve files. [Render storage documentation](https://render.com/docs/disks)

Uploads must embed buffers and textures. External glTF dependencies and Draco or Meshopt decoding are outside the supported upload/viewer workflow. Uploaded links are public. Material tint, HDRI and annotations stay in the preview session. Vite reports a large main JavaScript chunk.

## Live application

[Frontend on Vercel](https://3d-product-viewer-pi.vercel.app/) · [Backend on Render](https://threed-product-viewer-sgnt.onrender.com) · [Source repository](https://github.com/sujaynayek/3d-product-viewer)
