import config from './index';

export default {
  dialect: config.database.dialect,
  storage: config.database.storage,
  logging: config.database.logging,
  pool: config.database.pool
};