import { Config } from '../types';
import { ENVIRONMENT } from '../constants';

// Helper to get required env var
const getEnv = (key: string): string => {
  const value = process.env[key];
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

// Helper to get optional env var with no default
const getEnvOptional = (key: string): string => {
  return process.env[key] || '';
};

// Helper to get integer env var
const getEnvInt = (key: string): number => {
  const value = getEnv(key);
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a valid integer`);
  }
  return parsed;
};

// Helper to get boolean env var
const getEnvBool = (key: string): boolean => {
  const value = getEnv(key);
  return value.toLowerCase() === 'true';
};

const config: Config = {
  server: {
    port: getEnvInt('PORT'),
    host: getEnv('HOST'),
    logLevel: getEnv('LOG_LEVEL'),
    nodeEnv: getEnv('NODE_ENV')
  },

  database: {
    dialect: getEnv('DB_DIALECT'),
    storage: getEnv('DB_STORAGE'),
    logging: process.env.NODE_ENV === ENVIRONMENT.TEST ? false : console.log,
    pool: {
      max: getEnvInt('DB_POOL_MAX'),
      min: getEnvInt('DB_POOL_MIN'),
      acquire: getEnvInt('DB_POOL_ACQUIRE'),
      idle: getEnvInt('DB_POOL_IDLE')
    }
  },

  blockchain: {
    apiUrl: getEnv('BLOCKCHAIN_API_URL'),
    apiToken: getEnvOptional('BLOCKCHAIN_API_TOKEN'),
    feeApiUrl: getEnv('BLOCKCHAIN_FEE_API_URL'),
    defaultFeePerByte: getEnvInt('BLOCKCHAIN_DEFAULT_FEE_PER_BYTE')
  },

  wallet: {
    mnemonic: getEnvOptional('WALLET_MNEMONIC'),
    network: getEnv('WALLET_NETWORK'),
    name: getEnv('WALLET_NAME'),
    startingBalance: getEnvInt('WALLET_STARTING_BALANCE')
  },

  transaction: {
    batchLimit: getEnvInt('TRANSACTION_BATCH_LIMIT')
  },

  dispatcher: {
    enabled: getEnvBool('DISPATCHER_ENABLED'),
    intervalMs: getEnvInt('DISPATCHER_INTERVAL_MS')
  }
};

export default config;