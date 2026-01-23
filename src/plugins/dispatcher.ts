import fp from 'fastify-plugin';
import { FastifyInstance } from 'fastify';
import config from '../config';
import * as dispatcherService from '../services/dispatcher';
import { MESSAGES, ENVIRONMENT } from '../constants';

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: {
      start: () => void;
      stop: () => void;
      runOnce: () => Promise<DispatchResult>;
      isRunning: () => boolean;
    };
  }
}

interface DispatchResult {
  message?: string;
  tx?: { hash: string };
  processed?: number;
  [key: string]: unknown;
}

export default fp(async (fastify: FastifyInstance): Promise<void> => {
  let intervalId: NodeJS.Timeout | null = null;
  let isProcessing = false;

  const runDispatcher = async (): Promise<DispatchResult> => {
    if (isProcessing) {
      return { message: MESSAGES.DISPATCHER_ALREADY_PROCESSING };
    }

    isProcessing = true;
    try {
      fastify.log.info('Dispatcher: Starting batch processing...');
      const result = await dispatcherService.dispatch();
      fastify.log.info({ result }, 'Dispatcher: Batch processing complete');
      return result;
    } catch (error) {
      fastify.log.error({ error }, 'Dispatcher: Error during batch processing');
      return { message: MESSAGES.DISPATCHER_ERROR, error: String(error) };
    } finally {
      isProcessing = false;
    }
  };

  const start = (): void => {
    if (intervalId) {
      fastify.log.warn(MESSAGES.DISPATCHER_ALREADY_RUNNING);
      return;
    }

    const intervalMs = config.dispatcher.intervalMs;
    fastify.log.info(`Dispatcher: Starting with interval ${intervalMs}ms`);

    // Run immediately on start
    runDispatcher();

    // Then run periodically
    intervalId = setInterval(() => {
      runDispatcher();
    }, intervalMs);
  };

  const stop = (): void => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
      fastify.log.info(MESSAGES.DISPATCHER_STOPPED);
    }
  };

  const dispatcher = {
    start,
    stop,
    runOnce: runDispatcher,
    isRunning: () => intervalId !== null
  };

  fastify.decorate('dispatcher', dispatcher);

  // Auto-start if enabled and not in test mode
  if (config.dispatcher.enabled && config.server.nodeEnv !== ENVIRONMENT.TEST) {
    fastify.addHook('onReady', async () => {
      start();
    });
  }

  // Clean up on close
  fastify.addHook('onClose', async () => {
    stop();
  });
});