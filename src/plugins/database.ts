import fp from 'fastify-plugin';
import { FastifyInstance } from 'fastify';
import * as models from '../models';
import * as initService from '../services/init';

declare module 'fastify' {
  interface FastifyInstance {
    db: typeof models;
  }
}

export default fp(async (fastify: FastifyInstance): Promise<void> => {
  await models.init();

  // Initialize wallet and address if not exists
  try {
    const initResult = await initService.initialize();
    if (initResult.walletCreated) {
      fastify.log.info(`Wallet created: ${initResult.wallet?.name}`);
    }
    if (initResult.addressCreated) {
      fastify.log.info(`Initial address created: ${initResult.address?.addy}`);
    }
    if (!initResult.walletCreated && !initResult.addressCreated) {
      fastify.log.info('System already initialized with active address');
    }
  } catch (err) {
    fastify.log.error({ err }, 'Failed to initialize wallet/address');
  }

  fastify.decorate('db', models);

  fastify.addHook('onClose', async () => {
    await models.sequelize.close();
  });
});