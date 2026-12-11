import mongoose from 'mongoose';

export const MAX_SETTINGS_NAME_LENGTH = 100;
export const RGB_HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const viewerSettingsSchema = new mongoose.Schema({
  name: { type: String, trim: true, minlength: 1, maxlength: MAX_SETTINGS_NAME_LENGTH },
  backgroundColor: { type: String, required: true, match: RGB_HEX_COLOR },
  wireframe: { type: Boolean, required: true },
  modelUrl: { type: String },
}, { timestamps: true, strict: 'throw', versionKey: false });

// Use the ID to break ties when records share the same creation timestamp.
viewerSettingsSchema.index({ createdAt: -1, _id: -1 });

export default mongoose.model('ViewerSettings', viewerSettingsSchema);
