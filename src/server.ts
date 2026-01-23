import { build } from './app';
import config from './config';

const start = async (): Promise<void> => {
  try {
    const app = await build();
    const { port, host } = config.server;

    await app.listen({ port, host });

    console.log(`EKOINX BTC Server running on port ${port}`);
    console.log(`Environment: ${config.server.nodeEnv}`);
    console.log(`Swagger UI: http://localhost:${port}/documentation`);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

start();