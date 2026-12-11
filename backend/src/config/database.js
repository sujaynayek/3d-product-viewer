import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  } catch {
    // Driver errors may include connection details. Keep startup output safe to share.
    throw new Error('Could not connect to MongoDB. Check MONGODB_URI, credentials, and network access.');
  }
}

export function disconnectDatabase() {
  return mongoose.disconnect();
}
