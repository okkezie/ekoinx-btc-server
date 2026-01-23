import { FastifyInstance, FastifyRequest } from 'fastify';
import * as tokenService from '../services/token';
import { success, error, validateTransactionData } from '../utils/helpers';
import { responseSchema, errorSchema } from '../schemas/common';
import { API_TAGS, MESSAGES } from '../constants';

interface TokenParams {
  value: string;
  addy: string;
  userId: string;
  email: string;
}

export default async (fastify: FastifyInstance): Promise<void> => {
  fastify.get<{ Params: TokenParams }>('/token/:value/:addy/:userId/:email', {
    schema: {
      description: 'Generate authentication token for transaction',
      tags: [API_TAGS.TOKEN],
      params: {
        type: 'object',
        required: ['value', 'addy', 'userId', 'email'],
        properties: {
          value: { type: 'string', description: 'Transaction value in satoshis' },
          addy: { type: 'string', description: 'Wallet address (32+ chars)' },
          userId: { type: 'string', description: 'User ID' },
          email: { type: 'string', description: 'User email' }
        }
      },
      response: {
        200: responseSchema,
        400: errorSchema
      }
    }
  }, async (request: FastifyRequest<{ Params: TokenParams }>, reply) => {
    const params = request.params;

    if (!validateTransactionData(params)) {
      reply.status(400);
      return error(MESSAGES.INVALID_PARAMS);
    }

    const token = tokenService.generate(params);
    return success(MESSAGES.TOKEN_GENERATED, { token });
  });
};