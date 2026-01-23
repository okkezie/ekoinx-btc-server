import { FastifyInstance } from 'fastify';
import * as addressService from '../services/address';
import { API_TAGS } from '../constants';

export default async (fastify: FastifyInstance): Promise<void> => {
  fastify.get('/addy/active', {
    schema: {
      description: 'Get all active wallet addresses',
      tags: [API_TAGS.ADDRESS],
      response: {
        200: {
          type: 'object',
          properties: {
            addys: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: true
              }
            }
          }
        },
        500: {
          type: 'object',
          properties: {
            status: { type: 'string' }
          }
        }
      }
    }
  }, async (_request, reply) => {
    try {
      const addresses = await addressService.getActive();
      return { addys: addresses };
    } catch {
      reply.status(500);
      return { status: 'error' };
    }
  });
};