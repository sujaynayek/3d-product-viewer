# Submission checklist

## Mandatory assignment requirements

| Requirement | Implementation | Relevant source | Verification |
| --- | --- | --- | --- |
| Load GLB and glTF with Three.js | Complete | [Model loader](../frontend/src/services/modelLoader.js) | GLB and self-contained glTF rendered in prior Chrome integration checks. |
| Rotate, zoom and pan | Complete | [Camera controls](../frontend/src/components/viewer/CameraControls.jsx) | All three interactions passed local browser checks in Phase 7. |
| Ambient and directional lighting | Complete | [Product viewer](../frontend/src/components/viewer/ProductViewer.jsx) | Source inspected. Local Chrome verified model rendering and standard lighting fallback in Phase 8. |
| Upload a local GLB from the frontend | Complete | [Upload UI](../frontend/src/components/controls/ModelUpload.jsx), [API functions](../frontend/src/services/viewerApi.js) | Real local upload passed in Phase 8. Hosted browser retest pending. |
| Background color picker | Complete | [Viewer controls](../frontend/src/components/controls/ViewerControls.jsx) | Local color update and restoration passed in browser checks. |
| Wireframe toggle | Complete | [Model](../frontend/src/components/viewer/Model.jsx) | Local material replacement and restoration passed in Phase 8. |
| REST API for GLB and glTF upload | Complete | [Model routes](../backend/src/routes/modelRoutes.js), [Validator](../backend/src/services/modelValidation.js) | Phase 5 accepted both formats and rejected invalid files. Phase 10 verified GLB upload with production-style configuration. |
| Local file storage and public URLs | Complete | [Model storage](../backend/src/services/modelStorage.js), [Public file route](../backend/src/routes/modelRoutes.js) | Local upload generated the configured Render URL and served the GLB with CORS and CORP headers. Live asset readback pending. |
| Save background color, wireframe and timestamp in MongoDB | Complete | [Settings controller](../backend/src/controllers/settingsController.js), [Schema](../backend/src/models/ViewerSettings.js) | Phase 10 production start with local MongoDB returned 201 and both timestamps. |
| Retrieve saved configurations | Complete | [Settings routes](../backend/src/routes/settingsRoutes.js), [Settings controller](../backend/src/controllers/settingsController.js) | Local readback passed. Live API returned a settings array directly, with no Vercel CORS header. |
| GitHub repository with meaningful commits | Repository linked | [GitHub repository](https://github.com/sujaynayek/3d-product-viewer) | Origin and local history inspected. Phase 10 files await the user's commit and push. |
| Hosted working application | Cloud integration pending | [Vercel frontend](https://3d-product-viewer-pi.vercel.app/), [Render backend](https://threed-product-viewer-sgnt.onrender.com/api/health) | Both URLs returned HTTP 200. Served frontend bundle uses localhost. Render did not return an allow-origin header for Vercel. |
| Technical documentation of 2–3 pages | Complete | [Technical Markdown](TECHNICAL_DOCUMENT.md), [Technical PDF](TECHNICAL_DOCUMENT.pdf) | Two-page PDF generated and rendered for review. |

## Release checks and remaining actions

- [x] Frontend and backend lint passed. Production Vite build succeeded and its bundle contains the configured Render URL. The build still warns about the main JavaScript chunk size.
- [x] Backend `npm start` honored a non-default `PORT` and successfully used local MongoDB.
- [x] Git ignores tested local environment and upload paths. Only the two environment templates and the upload directory placeholder are tracked among those paths. The plaintext MongoDB URI pattern scan found no matches in the tracked checkout or reachable history.
- [ ] Rotate the MongoDB Atlas credential disclosed during the handoff and update the server-side secret.
- [ ] Set Production `VITE_API_URL` on Vercel and `CLIENT_URL` plus `PUBLIC_BASE_URL` on Render using the values in the [deployment instructions](../README.md#verification-and-deployment). Apply approved rebuilds.
- [ ] Confirm live upload, returned HTTPS model-file response, browser CORS and saved configuration restoration. Live `PUBLIC_BASE_URL` and model-file response headers are unverified because no hosted upload URL was available in the settings list.
- [ ] Decide whether uploaded files must survive Render restarts for the demo. The current filesystem should be treated as ephemeral until persistent storage is confirmed.
- [ ] Optional walkthrough recording. No recording was provided or created.
