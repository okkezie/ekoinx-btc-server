import fp from 'fastify-plugin';
import { FastifyInstance } from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import config from '../config';
import { API_INFO, API_TAGS, AUTH } from '../constants';

export default fp(async (fastify: FastifyInstance): Promise<void> => {
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: API_INFO.TITLE,
        description: API_INFO.DESCRIPTION,
        version: API_INFO.VERSION
      },
      servers: [{ url: `http://localhost:${config.server.port}` }],
      tags: [
        { name: API_TAGS.HEALTH, description: 'Health check endpoints' },
        { name: API_TAGS.TOKEN, description: 'Token generation' },
        { name: API_TAGS.ADDRESS, description: 'Address management' },
        { name: API_TAGS.TRANSACTION, description: 'Transaction endpoints' },
        { name: API_TAGS.DISPATCHER, description: 'Transaction dispatcher management' }
      ],
      components: {
        securitySchemes: {
          apiKey: {
            type: 'apiKey',
            name: 'Authorization',
            in: 'header',
            description: `Format: ${AUTH.PREFIX}<token>`
          }
        }
      }
    }
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/documentation',
    uiConfig: { docExpansion: 'list', deepLinking: false },
    staticCSP: true
  });
});