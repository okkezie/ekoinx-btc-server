import { FastifyInstance } from 'fastify';
import { success, error } from '../utils/helpers';
import { responseSchema, errorSchema } from '../schemas/common';
import { API_TAGS, MESSAGES } from '../constants';

export default async (fastify: FastifyInstance): Promise<void> => {
  // Get dispatcher status
  fastify.get('/dispatcher/status', {
    schema: {
      description: 'Get dispatcher status',
      tags: [API_TAGS.DISPATCHER],
      response: {
        200: {
          type: 'object',
          properties: {
            running: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, async () => {
    const dispatcher = (fastify as FastifyInstance & { dispatcher: { isRunning: () => boolean } }).dispatcher;
    const isRunning = dispatcher.isRunning();
    return {
      running: isRunning,
      message: isRunning ? MESSAGES.DISPATCHER_ALREADY_RUNNING : MESSAGES.DISPATCHER_ALREADY_STOPPED
    };
  });

  // Manually trigger dispatcher
  fastify.post('/dispatcher/run', {
    schema: {
      description: 'Manually trigger the dispatcher to process pending transactions',
      tags: [API_TAGS.DISPATCHER],
      response: {
        200: responseSchema,
        500: errorSchema
      }
    }
  }, async (_request, reply) => {
    try {
      const dispatcher = (fastify as FastifyInstance & { dispatcher: { runOnce: () => Promise<unknown> } }).dispatcher;
      const result = await dispatcher.runOnce();
      return success(MESSAGES.DISPATCHER_EXECUTED, result);
    } catch (err) {
      reply.status(500);
      return error(MESSAGES.DISPATCHER_ERROR, { error: String(err) });
    }
  });

  // Start dispatcher
  fastify.post('/dispatcher/start', {
    schema: {
      description: 'Start the periodic dispatcher',
      tags: [API_TAGS.DISPATCHER],
      response: {
        200: responseSchema
      }
    }
  }, async () => {
    const dispatcher = (fastify as FastifyInstance & { dispatcher: { start: () => void; isRunning: () => boolean } }).dispatcher;
    if (dispatcher.isRunning()) {
      return success(MESSAGES.DISPATCHER_ALREADY_RUNNING);
    }
    dispatcher.start();
    return success(MESSAGES.DISPATCHER_STARTED);
  });

  // Stop dispatcher
  fastify.post('/dispatcher/stop', {
    schema: {
      description: 'Stop the periodic dispatcher',
      tags: [API_TAGS.DISPATCHER],
      response: {
        200: responseSchema
      }
    }
  }, async () => {
    const dispatcher = (fastify as FastifyInstance & { dispatcher: { stop: () => void; isRunning: () => boolean } }).dispatcher;
    if (!dispatcher.isRunning()) {
      return success(MESSAGES.DISPATCHER_ALREADY_STOPPED);
    }
    dispatcher.stop();
    return success(MESSAGES.DISPATCHER_STOPPED);
  });
};