import ViewerSettings from '../models/ViewerSettings.js';

const MAX_RETURNED_SETTINGS = 50;

export async function saveSettings(_request, response) {
  const data = await ViewerSettings.create(response.locals.viewerSettings);
  response.status(201).json({ success: true, message: 'Viewer settings saved', data });
}

export async function listSettings(_request, response) {
  const data = await ViewerSettings.find()
    .select('_id name backgroundColor wireframe modelUrl createdAt updatedAt')
    .sort({ createdAt: -1, _id: -1 })
    .limit(MAX_RETURNED_SETTINGS)
    .lean();

  response.json({ success: true, message: 'Viewer settings retrieved', data });
}
