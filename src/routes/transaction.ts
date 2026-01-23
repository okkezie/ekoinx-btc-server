import { FastifyInstance, FastifyRequest } from 'fastify';
import * as transactionService from '../services/transaction';
import { success, error, validateTransactionData } from '../utils/helpers';
import { responseSchema, errorSchema } from '../schemas/common';
import { API_TAGS, MESSAGES, AUTH } from '../constants';

interface TransactionBody {
  value: number;
  addy: string;
  userId: string;
  email: string;
}

interface TransactionHeaders {
  authorization?: string;
  'x-forwarded-for'?: string;
}

export default async (fastify: FastifyInstance): Promise<void> => {
  fastify.post<{ Body: TransactionBody; Headers: TransactionHeaders }>('/transaction', {
    schema: {
      description: 'Submit a new transaction request',
      tags: [API_TAGS.TRANSACTION],
      headers: {
        type: 'object',
        required: [AUTH.HEADER],
        properties: {
          authorization: {
            type: 'string',
            description: `Format: ${AUTH.PREFIX}<token>`
          }
        }
      },
      body: {
        type: 'object',
        required: ['value', 'addy', 'userId', 'email'],
        properties: {
          value: { type: 'number', description: 'Value in satoshis' },
          addy: { type: 'string', description: 'Destination address' },
          userId: { type: 'string', description: 'User ID' },
          email: { type: 'string', format: 'email', description: 'User email' }
        }
      },
      response: {
        200: responseSchema,
        400: errorSchema,
        401: errorSchema,
        500: errorSchema
      },
      security: [{ apiKey: [] }]
    }
  }, async (request: FastifyRequest<{ Body: TransactionBody; Headers: TransactionHeaders }>, reply) => {
    const data = { ...request.body };

    if (!validateTransactionData(data)) {
      reply.status(400);
      return error(MESSAGES.BAD_REQUEST);
    }

    const ip = request.ip || request.headers['x-forwarded-for'] || 'unknown';
    const token = request.headers.authorization;

    if (!token?.includes(AUTH.PREFIX.trim())) {
      reply.status(400);
      return error(MESSAGES.INVALID_AUTH_FORMAT);
    }

    const result = await transactionService.createRequest(token, {
      ...data,
      ip
    });

    if (!result.success) {
      reply.status(401);
      return error(MESSAGES.UNAUTHORIZED);
    }

    return success(MESSAGES.TRANSACTION_RECEIVED);
  });
};