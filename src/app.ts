import Fastify, { FastifyInstance, FastifyError, FastifyRequest, FastifyReply } from 'fastify';
import helmet from '@fastify/helmet';
import compress from '@fastify/compress';
import { error } from './utils/helpers';
import config from './config';
import swaggerPlugin from './plugins/swagger';
import databasePlugin from './plugins/database';
import dispatcherPlugin from './plugins/dispatcher';
import routes from './routes';
import { RESPONSE_CODE, RESPONSE_STATUS } from './constants';

interface ValidationError {
  instancePath?: string;
  params?: { missingProperty?: string };
  message?: string;
  keyword?: string;
}

interface BuildOptions {
  logger?: boolean | { level: string };
}

export const build = async (opts: BuildOptions = {}): Promise<FastifyInstance> => {
  const fastify = Fastify({
    logger: opts.logger !== false ? { level: config.server.logLevel } : false,
    ...opts
  });

  // Error handler
  fastify.setErrorHandler((err: FastifyError & { validation?: ValidationError[] }, request: FastifyRequest, reply: FastifyReply) => {
    if (err.validation) {
      const errors = err.validation.map((e: ValidationError) => ({
        field: e.instancePath || e.params?.missingProperty || 'unknown',
        message: e.message || 'validation error',
        keyword: e.keyword || 'unknown'
      }));

      const firstError = errors[0];
      const message = firstError?.keyword === 'required'
        ? `Missing required field: ${firstError.field}`
        : `Validation error: ${firstError?.message || 'unknown'}`;

      return reply.status(400).send({
        code: RESPONSE_CODE.ERROR,
        status: RESPONSE_STATUS.FAILED,
        description: message,
        data: { errors }
      });
    }

    reply.status(err.statusCode || 500).send(error(err.message));
  });

  // Security & compression
  await fastify.register(helmet, { contentSecurityPolicy: false });
  await fastify.register(compress);

  // Plugins
  await fastify.register(swaggerPlugin);
  await fastify.register(databasePlugin);
  await fastify.register(dispatcherPlugin);

  // Routes
  await fastify.register(routes);

  return fastify;
};