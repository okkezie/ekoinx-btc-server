// Config types
export interface ServerConfig {
  port: number;
  host: string;
  logLevel: string;
  nodeEnv: string;
}

export interface DatabaseConfig {
  dialect: string;
  storage: string;
  logging: boolean | ((sql: string) => void);
  pool: {
    max: number;
    min: number;
    acquire: number;
    idle: number;
  };
}

export interface BlockchainConfig {
  apiUrl: string;
  apiToken: string;
  feeApiUrl: string;
  defaultFeePerByte: number;
}

export interface WalletConfig {
  mnemonic: string;
  network: string;
  name: string;
  startingBalance: number;
}

export interface TransactionConfig {
  batchLimit: number;
}

export interface DispatcherConfig {
  enabled: boolean;
  intervalMs: number;
}

export interface Config {
  server: ServerConfig;
  database: DatabaseConfig;
  blockchain: BlockchainConfig;
  wallet: WalletConfig;
  transaction: TransactionConfig;
  dispatcher: DispatcherConfig;
}

// API Response types
export interface ApiResponse<T = unknown> {
  code: number;
  status: 'success' | 'failed';
  description: string;
  data: T | null;
}

export interface ValidationError {
  field: string;
  message: string;
  keyword: string;
}

// Transaction types
export interface TransactionData {
  value: number | string;
  addy: string;
  userId: string;
  email: string;
  ip?: string;
  ref?: string;
  status?: string;
  remarks?: string;
}

export interface TransactionResult {
  success: boolean;
}

// Address types
export interface AddressData {
  id?: number;
  walletId: number;
  indx: number;
  path: string;
  addy: string;
  hardened?: boolean;
  spent?: boolean;
  active?: boolean;
  balance?: number;
  prevAddy?: string | null;
  nextAddy?: string | null;
  spentOn?: Date | null;
  purpose?: string;
  remarks?: string | null;
}

// Bitcoin types
export interface DerivedAddress {
  address: string;
  keyPair: { privateKey: string };
}

export interface UnspentOutput {
  tx_hash: string;
  tx_output_n: number;
  value: number;
}

export interface TransactionOutput {
  addy: string;
  value: number;
}

export interface BuiltTransaction {
  toHex: () => string;
  getId: () => string;
}

export interface BroadcastResponse {
  tx?: { hash: string };
  [key: string]: unknown;
}

// Health types
export interface HealthResponse {
  status: string;
  timestamp: string;
  uptime: number;
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  database: string;
}