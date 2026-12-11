# RenderStudio 3D development guide

RenderStudio 3D is a 3D product viewer for the Quleep technical hiring assignment. Users will upload product models, explore them in a browser, customize the viewer, and save and retrieve configurations.

## Working agreement

- Work on one phase at a time and implement only the scope explicitly requested in the current prompt. Use [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) as the roadmap. Wait for the Phase 1 prompt before scaffolding and for user approval after every completed phase.
- Inspect existing files and applicable instructions before editing. Explain the reason before deleting or overwriting working code.
- Use Windows PowerShell-compatible commands. Check dependency compatibility before choosing or updating versions.
- Use modern JavaScript ES6+ and ES modules with `import` and `export` throughout. Avoid CommonJS `require` and `module.exports`.
- Keep code modular and readable, with meaningful names and clear responsibilities. Reuse React components where appropriate and avoid speculative abstractions and unnecessary dependencies.
- Explain important logic, API flows, and Three.js concepts in comments where the code alone is insufficient. Use JSDoc for important reusable functions when it clarifies contracts. Skip comments that simply restate syntax.
- Keep credentials, secrets, and production API URLs out of source code. Document required variables in app-specific `.env.example` files with placeholders and keep real local env files out of version control.
- Keep authentication, payments, and unrelated features out of scope. Optional viewer enhancements require an explicit request.
- Obtain user approval before creating Git commits or pushing code. Report verification as passed only when the corresponding command or check ran successfully.

## Architecture

- Keep the applications in root-level `frontend/` and `backend/` directories, each with its own dependencies and scripts.
- Build the frontend with React, Vite, Tailwind CSS, Three.js, React Three Fiber, React Three Drei, Axios, and Lucide React. Keep scene rendering and camera controls separate from viewer controls, upload state, and API calls. Load GLB/GLTF, support rotation, zoom and pan, and use ambient and directional lights. The local file picker must accept GLB files. Manage background color and wireframe state in React and apply those settings to the scene.
- Build the backend with Node.js, Express, MongoDB, Mongoose, Multer, dotenv, CORS, and Helmet. Keep routing, request validation, file storage, and persistence responsibilities clear. Validate at the HTTP boundary and use centralized error handling with consistent client-safe responses.
- Store model files on the backend filesystem and expose them at public URLs. Use server-generated storage names and validate upload size, format, and resource paths. For GLTF files that reference external buffers or textures, define how those assets are supplied and validate that they resolve within the upload's public directory.
- Store viewer configurations in MongoDB with background color, wireframe mode, and a server-generated timestamp. Keep binary model files on disk. Document REST payloads and responses when the endpoints are implemented.
- Deploy the frontend to Vercel, the backend to Render, and the database to MongoDB Atlas. Configure frontend API origin, backend CORS, upload storage, and MongoDB access through environment variables. Use persistent storage for hosted uploads and verify that browser requests can load the public model URLs.

## Phase handoff

- Summarize the implementation and important decisions. List every created or modified file.
- Run relevant build, lint, and test commands. Report actual outcomes and identify checks that were unavailable or skipped.
- Note known limitations and unresolved issues, give manual verification steps, and suggest a meaningful Git commit message.
- Stop and wait for approval before starting the next phase.
