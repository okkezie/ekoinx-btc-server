/**
 * Centralized string constants for the application
 */

// Transaction/Request status
export const STATUS = {
  PENDING: 'PENDING',
  PUSHED: 'PUSHED',
  FAILED: 'FAILED',
  CONFIRMED: 'CONFIRMED'
} as const;

// API response status
export const RESPONSE_STATUS = {
  SUCCESS: 'success',
  FAILED: 'failed'
} as const;

// Response codes
export const RESPONSE_CODE = {
  SUCCESS: 0,
  ERROR: 2
} as const;

// Health status
export const HEALTH_STATUS = {
  HEALTHY: 'healthy',
  UNHEALTHY: 'unhealthy'
} as const;

// Database connection status
export const DB_STATUS = {
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected'
} as const;

// Address purpose
export const ADDRESS_PURPOSE = {
  OUT: 'OUT',
  IN: 'IN',
  CHANGE: 'CHANGE'
} as const;

// BIP44 derivation paths
export const DERIVATION_PATH = {
  ROOT: "m/44'/0'/0'/0/0",
  TEMPLATE: "m/0'/0/"  // Append index for child addresses
} as const;

// API messages
export const MESSAGES = {
  // Success messages
  TOKEN_GENERATED: 'Token generated successfully',
  TRANSACTION_RECEIVED: 'Transaction received',
  DISPATCHER_EXECUTED: 'Dispatcher executed',
  DISPATCHER_STARTED: 'Dispatcher started',
  DISPATCHER_STOPPED: 'Dispatcher stopped',
  DISPATCHER_ALREADY_RUNNING: 'Dispatcher already running',
  DISPATCHER_ALREADY_STOPPED: 'Dispatcher already stopped',

  // Error messages
  INVALID_PARAMS: 'Invalid request parameters',
  BAD_REQUEST: 'Bad Request',
  UNAUTHORIZED: 'Unauthorized',
  INVALID_AUTH_FORMAT: 'Invalid authorization format',
  DISPATCHER_ERROR: 'Failed to run dispatcher',

  // Dispatcher messages
  NO_PENDING_TRANSACTIONS: 'No pending transactions',
  NO_ACTIVE_ADDRESS: 'No active address available',
  INSUFFICIENT_BALANCE: 'Insufficient balance',
  FAILED_GENERATE_ADDRESS: 'Failed to generate new address',
  DISPATCHER_ALREADY_PROCESSING: 'Dispatcher already processing',

  // Init messages
  NO_MNEMONIC: 'No wallet mnemonic configured. Cannot create initial wallet.'
} as const;

// Authorization
export const AUTH = {
  PREFIX: 'EKOINX ',
  HEADER: 'authorization'
} as const;

// Swagger/API info
export const API_INFO = {
  TITLE: 'EKOINX BTC Server API',
  DESCRIPTION: 'A lightweight API for bitcoin wallet transactions',
  VERSION: '2.0.0'
} as const;

// Tag names for Swagger
export const API_TAGS = {
  HEALTH: 'health',
  TOKEN: 'token',
  ADDRESS: 'address',
  TRANSACTION: 'transaction',
  DISPATCHER: 'dispatcher'
} as const;

// Environment names
export const ENVIRONMENT = {
  DEVELOPMENT: 'development',
  PRODUCTION: 'production',
  TEST: 'test'
} as const;

// Type exports for use in type definitions
export type StatusType = typeof STATUS[keyof typeof STATUS];
export type ResponseStatusType = typeof RESPONSE_STATUS[keyof typeof RESPONSE_STATUS];
export type HealthStatusType = typeof HEALTH_STATUS[keyof typeof HEALTH_STATUS];
export type DbStatusType = typeof DB_STATUS[keyof typeof DB_STATUS];
export type AddressPurposeType = typeof ADDRESS_PURPOSE[keyof typeof ADDRESS_PURPOSE];