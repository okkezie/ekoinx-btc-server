import dotenv from 'dotenv';
dotenv.config();

// Override with test-specific values - set all required environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = '3001';
process.env.HOST = '0.0.0.0';
process.env.LOG_LEVEL = 'error';

// Database
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.DB_POOL_MAX = '5';
process.env.DB_POOL_MIN = '0';
process.env.DB_POOL_ACQUIRE = '30000';
process.env.DB_POOL_IDLE = '10000';

// Blockchain
process.env.BLOCKCHAIN_API_URL = 'https://api.blockcypher.com/v1/bcy/test';
process.env.BLOCKCHAIN_API_TOKEN = '';
process.env.BLOCKCHAIN_FEE_API_URL = 'https://bitcoinfees.earn.com/api/v1/fees/recommended';
process.env.BLOCKCHAIN_DEFAULT_FEE_PER_BYTE = '50';

// Wallet
process.env.WALLET_MNEMONIC = 'walk patrol inch critic chat air dizzy toddler group taste receive simple';
process.env.WALLET_NETWORK = 'testnet';
process.env.WALLET_NAME = 'Primary Wallet';
process.env.WALLET_STARTING_BALANCE = '0';

// Transaction
process.env.TRANSACTION_BATCH_LIMIT = '10';

// Dispatcher
process.env.DISPATCHER_ENABLED = 'false';
process.env.DISPATCHER_INTERVAL_MS = '60000';

jest.setTimeout(30000);