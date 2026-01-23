import { FastifyInstance } from 'fastify';
import healthRoutes from './health';
import tokenRoutes from './token';
import addressRoutes from './address';
import transactionRoutes from './transaction';
import dispatcherRoutes from './dispatcher';

export default async (fastify: FastifyInstance): Promise<void> => {
  await fastify.register(healthRoutes);
  await fastify.register(tokenRoutes);
  await fastify.register(addressRoutes);
  await fastify.register(transactionRoutes);
  await fastify.register(dispatcherRoutes);
};