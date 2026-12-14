# RenderStudio 3D

Quleep technical assignment | Technical brief

## Overview and architecture

RenderStudio 3D lets users upload a product model, inspect it with orbit controls, customize the viewport, and restore a saved presentation. The browser renders the 3D scene. Express validates uploads and settings. Atlas persists settings while the backend filesystem stores model binaries.

```mermaid
flowchart LR
  V[Vercel static build] --> B[Browser viewer]
  B --> E[Render Express API]
  E --> M[MongoDB Atlas settings]
  E --> F[Model filesystem]
```

## Stack and source layout

React, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei, Axios and Lucide power the browser. Node.js, Express, Multer, Helmet, CORS, dotenv, Khronos glTF Validator and Mongoose power the backend.

- **frontend/src** contains scene and camera components, workspace controls, state hooks and API services. **frontend/public/models** contains the sample model and studio HDRI.
- **backend/src** separates startup, routes, controllers, validation and storage. **backend/uploads** is the default runtime model directory.
- **docs** contains this brief and the submission audit.

## Important technical decisions

- **Safe replacement.** The client downloads, decodes and measures a candidate before showing it. Failed candidates leave the current view intact. Bounds normalize the model and determine a camera fit across aspect ratios.
- **Controlled uploads.** Multer stages a single file privately. The backend validates format, contents and resource references before publishing a UUID-based filename. The API supplies model-specific media types and cross-origin headers.
- **Reversible customization.** Material tint and wireframe use owned clones with original texture references. The studio HDRI supplements standard lighting. Annotations use mesh raycasting and remain in the active preview.

<!-- pagebreak -->

## API and database

| Endpoint | Behavior |
| --- | --- |
| GET /api/health | HTTP liveness |
| POST /api/models/upload | Accepts one multipart model. Returns 201 and public URL metadata. |
| GET /uploads/{filename} | Serves a validated model |
| POST /api/settings | Returns 201 and newly saved configuration |
| GET /api/settings | Returns up to 50 settings, newest first |

A ViewerSettings record contains required backgroundColor and wireframe, optional name and modelUrl, and Mongoose-managed createdAt and updatedAt. The API validates inputs before writing. A descending creation-time and ID index supports stable newest-first retrieval.

## Deployment

1. **Atlas.** Set up an application database, a scoped database user and network access for Render. Put the connection string in Render's server-only MONGODB_URI.
2. **Render.** Choose backend as the root. Build with npm ci and start with npm start. Set NODE_ENV, CLIENT_URL and PUBLIC_BASE_URL, and let Render provide PORT. Use /api/health for liveness.
3. **Vercel.** Choose frontend as the root and Vite as the preset. Build with npm run build and publish dist. Set VITE_API_URL to the Render base URL before building.
4. **Verify.** From the live frontend, upload a GLB, confirm its returned URL loads across origins, save a configuration, and refresh to restore it.

## Known limitations

The app accepts GLB and self-contained glTF 2.0 up to 25 MiB. Draco and Meshopt decoding are outside the viewer's supported formats. Uploaded model links are public. The default Render filesystem can lose uploads on restart or redeploy while Atlas retains settings. An approved persistent disk can preserve files via UPLOAD_DIR. Object storage would require an adapter and a serving policy. Bonus viewer controls remain session-local.

## Submission links

[GitHub repository](https://github.com/sujaynayek/3d-product-viewer) · [Vercel frontend](https://3d-product-viewer-pi.vercel.app/) · [Render API](https://threed-product-viewer-sgnt.onrender.com/api/health)
