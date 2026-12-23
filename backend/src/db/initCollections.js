import 'dotenv/config';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { MODELS } from '../models/index.js';

/**
 * Ensures all 20 MongoDB collections and their indexes exist in MongoDB Atlas.
 */
export async function initializeCollections() {
  const existing = await mongoose.connection.db
    .listCollections({}, { nameOnly: true })
    .toArray();
  const existingNames = new Set(existing.map((col) => col.name));

  for (const Model of MODELS) {
    const collectionName = Model.collection.collectionName;
    if (!existingNames.has(collectionName)) {
      await Model.createCollection();
    }
    await Model.syncIndexes();
  }

  return MODELS.map((Model) => Model.collection.collectionName);
}

async function runCli() {
  try {
    const connection = await connectDatabase();
    if (!connection) {
      console.error(
        '[DB Init] Cannot initialize collections until MONGO_URI is configured in backend/.env.'
      );
      process.exit(1);
    }

    const created = await initializeCollections();
    console.log(`[DB Init] Synchronized ${created.length} collections and indexes:`);
    console.log(created.join(', '));
    await mongoose.connection.close();
  } catch (error) {
    console.error('[DB Init] Failed:', error.message);
    process.exit(1);
  }
}

const isDirectExecution =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  runCli();
}
