import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import { connectDatabase } from './config/db.js';
import { seedDatabaseIfEmpty } from './db/seedDatabase.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    const connection = await connectDatabase();
    if (connection) {
      const seedResult = await seedDatabaseIfEmpty();
      if (seedResult.seeded) {
        console.log(`[DB] Seeded initial 20 collections (${seedResult.products} products).`);
      }
    }

    const server = app.listen(PORT, () => {
      console.log(
        `[Server] Running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`
      );
    });

    const shutdown = async (signal) => {
      console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        if (mongoose.connection.readyState !== 0) {
          await mongoose.connection.close();
        }
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[Server] Startup failed:', error.message);
    process.exit(1);
  }
}

startServer();
