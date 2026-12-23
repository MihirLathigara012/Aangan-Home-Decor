import mongoose from 'mongoose';
import '../models/index.js';

const DB_READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersAttached = false;
let activeTarget = 'unconfigured';

function isPlaceholderUri(uri) {
  return (
    !uri ||
    uri.includes('<username>') ||
    uri.includes('<password>') ||
    uri.includes('<cluster>')
  );
}

/**
 * Returns the current Mongoose connection status label.
 */
export function getDatabaseStatus() {
  return DB_READY_STATES[mongoose.connection.readyState] ?? 'unknown';
}

/**
 * Returns whether the connection is using MongoDB Atlas or local MongoDB.
 */
export function getDatabaseTarget() {
  return activeTarget;
}

/**
 * Connects to MongoDB Atlas (or local MongoDB fallback in dev if MONGO_URI is a placeholder).
 */
export async function connectDatabase() {
  const atlasUri = process.env.MONGO_URI?.trim();
  const localUri = process.env.LOCAL_MONGO_URI?.trim() || 'mongodb://127.0.0.1:27017/aangan_home_decor_db';
  const useLocalFallback = isPlaceholderUri(atlasUri);

  if (useLocalFallback && process.env.NODE_ENV === 'production') {
    console.warn(
      '[DB] MONGO_URI is not configured yet. Update backend/.env with your MongoDB Atlas connection string.'
    );
    return null;
  }

  const targetUri = useLocalFallback ? localUri : atlasUri;
  activeTarget = useLocalFallback ? 'local-mongodb' : 'mongodb-atlas';

  if (useLocalFallback) {
    console.warn(
      `[DB] Atlas MONGO_URI placeholder detected; connecting to local MongoDB (${localUri}).`
    );
  }

  if (!listenersAttached) {
    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] MongoDB disconnected.');
    });

    mongoose.connection.on('error', (err) => {
      console.error('[DB] MongoDB runtime error:', err.message);
    });

    listenersAttached = true;
  }

  const connection = await mongoose.connect(targetUri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log(
    `[DB] Connected to ${activeTarget} (${connection.connection.host}/${connection.connection.name})`
  );

  return connection;
}
