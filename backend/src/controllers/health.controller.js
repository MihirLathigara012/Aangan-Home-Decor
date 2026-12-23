import { getDatabaseStatus, getDatabaseTarget } from '../config/db.js';
import { MODELS } from '../models/index.js';

/**
 * Responds with server and MongoDB connection health details.
 */
export function getHealthStatus(_req, res) {
  res.status(200).json({
    success: true,
    service: 'Aangan Home Decor API',
    database: getDatabaseStatus(),
    target: getDatabaseTarget(),
    collectionsCount: MODELS.length,
    timestamp: new Date().toISOString(),
  });
}
