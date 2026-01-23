import os from 'os';
import { FastifyInstance } from 'fastify';
import { HEALTH_STATUS, DB_STATUS, API_TAGS, DbStatusType } from '../constants';

export default async (fastify: FastifyInstance): Promise<void> => {
  fastify.get('/health', {
    schema: {
      description: 'Health check endpoint',
      tags: [API_TAGS.HEALTH],
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            timestamp: { type: 'string' },
            uptime: { type: 'number' },
            memory: {
              type: 'object',
              properties: {
                used: { type: 'number' },
                total: { type: 'number' },
                percentage: { type: 'number' }
              }
            },
            database: { type: 'string' }
          }
        }
      }
    }
  }, async () => {
    const memUsed = process.memoryUsage().heapUsed;
    const memTotal = os.totalmem();

    let dbStatus: DbStatusType = DB_STATUS.CONNECTED;
    try {
      const db = (fastify as FastifyInstance & { db: { sequelize: { authenticate: () => Promise<void> } } }).db;
      await db.sequelize.authenticate();
    } catch {
      dbStatus = DB_STATUS.DISCONNECTED;
    }

    return {
      status: HEALTH_STATUS.HEALTHY,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: {
        used: Math.round(memUsed / 1024 / 1024),
        total: Math.round(memTotal / 1024 / 1024),
        percentage: Math.round((memUsed / memTotal) * 100 * 100) / 100
      },
      database: dbStatus
    };
  });
};