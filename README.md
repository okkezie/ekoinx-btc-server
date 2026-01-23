# EKOINX BTC Server

A lightweight, production-ready Fastify API for Bitcoin wallet transaction management, written in TypeScript.

## Overview

EKOINX BTC Server provides a secure API for managing Bitcoin transactions with token-based authentication. It handles the complete transaction lifecycle from request submission through batch processing and blockchain broadcast.

### Key Features

- **Token-Based Authentication** - Secure transaction authorization using encrypted tokens
- **Batch Transaction Processing** - Efficient batching of multiple transactions to reduce fees
- **Automatic Dispatcher** - Configurable periodic processing of pending transactions
- **HD Wallet Support** - Hierarchical Deterministic (BIP44) address derivation
- **Auto-Initialization** - Automatic wallet and address creation on first startup
- **SQLite Persistence** - Lightweight database with connection pooling
- **Swagger UI Documentation** - Interactive API documentation
- **Health Monitoring** - Real-time system health and database status
- **Full TypeScript Support** - Type-safe codebase with comprehensive interfaces

## Table of Contents

- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Authentication](#authentication)
- [Transaction Flow](#transaction-flow)
- [Dispatcher System](#dispatcher-system)
- [Error Handling](#error-handling)
- [Project Structure](#project-structure)
- [Testing](#testing)
- [Security](#security)

## Quick Start

### Prerequisites

- Node.js >= 16.0.0
- npm or yarn

### Installation

```bash
# Clone and install
git clone <repository-url>
cd ekoinx-btc-server
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings (all variables are required)

# Build and run
npm run build
npm start
```

### Development Mode

```bash
npm run dev    # Run with ts-node and hot reload
```

### Access Points

- **API Server**: `http://localhost:3000`
- **Swagger UI**: `http://localhost:3000/documentation`
- **OpenAPI JSON**: `http://localhost:3000/documentation/json`

## Configuration

All configuration is managed via environment variables. **All variables are required** unless marked optional.

### Server Configuration

| Variable | Example | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server listening port |
| `HOST` | `0.0.0.0` | Server bind address |
| `LOG_LEVEL` | `info` | Logging level (trace, debug, info, warn, error, fatal) |
| `NODE_ENV` | `development` | Environment (development, production, test) |

### Database Configuration

| Variable | Example | Description |
|----------|---------|-------------|
| `DB_DIALECT` | `sqlite` | Database dialect |
| `DB_STORAGE` | `./database.sqlite` | SQLite database file path |
| `DB_POOL_MAX` | `5` | Maximum connection pool size |
| `DB_POOL_MIN` | `0` | Minimum connection pool size |
| `DB_POOL_ACQUIRE` | `30000` | Max time (ms) to acquire connection |
| `DB_POOL_IDLE` | `10000` | Max time (ms) connection can be idle |

### Blockchain API Configuration

| Variable | Example | Description |
|----------|---------|-------------|
| `BLOCKCHAIN_API_URL` | `https://api.blockcypher.com/v1/bcy/test` | Blockchain API endpoint |
| `BLOCKCHAIN_API_TOKEN` | `your_token` | API authentication token (optional) |
| `BLOCKCHAIN_FEE_API_URL` | `https://bitcoinfees.earn.com/api/v1/fees/recommended` | Fee estimation API |
| `BLOCKCHAIN_DEFAULT_FEE_PER_BYTE` | `50` | Fallback fee rate in satoshis |

### Wallet Configuration

| Variable | Example | Description |
|----------|---------|-------------|
| `WALLET_MNEMONIC` | `word1 word2 ... word12` | BIP39 mnemonic phrase (optional but required for address generation) |
| `WALLET_NETWORK` | `testnet` | Bitcoin network (mainnet, testnet) |
| `WALLET_NAME` | `Primary Wallet` | Wallet identifier in database |
| `WALLET_STARTING_BALANCE` | `100000000` | Initial balance in satoshis (1 BTC = 100,000,000 satoshis) |

### Transaction Configuration

| Variable | Example | Description |
|----------|---------|-------------|
| `TRANSACTION_BATCH_LIMIT` | `10` | Maximum transactions per batch |

### Dispatcher Configuration

| Variable | Example | Description |
|----------|---------|-------------|
| `DISPATCHER_ENABLED` | `true` | Enable automatic dispatcher on startup |
| `DISPATCHER_INTERVAL_MS` | `60000` | Dispatch interval in milliseconds (60000 = 1 minute) |

## API Reference

### Response Format

All API responses follow a consistent format:

```json
{
  "code": 0,
  "status": "success",
  "description": "Operation completed successfully",
  "data": { ... }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `code` | number | `0` for success, `2` for error |
| `status` | string | `"success"` or `"failed"` |
| `description` | string | Human-readable message |
| `data` | object/null | Response payload or null |

---

### Health Check

Check system health, database connectivity, and resource usage.

```http
GET /health
```

#### Response

```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600.5,
  "memory": {
    "used": 45,
    "total": 16384,
    "percentage": 0.27
  },
  "database": "connected"
}
```

| Field | Description |
|-------|-------------|
| `status` | System health status (`healthy` / `unhealthy`) |
| `timestamp` | Current server time (ISO 8601) |
| `uptime` | Server uptime in seconds |
| `memory.used` | Used heap memory in MB |
| `memory.total` | Total system memory in MB |
| `memory.percentage` | Memory usage percentage |
| `database` | Database connection status (`connected` / `disconnected`) |

---

### Generate Token

Generate an authentication token for transaction submission. The token is derived from the transaction parameters and must be used when submitting the transaction.

```http
GET /token/:value/:addy/:userId/:email
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `value` | string | Transaction value in satoshis |
| `addy` | string | Destination Bitcoin address (min 32 chars) |
| `userId` | string | Unique user identifier |
| `email` | string | User email address |

#### Example Request

```bash
curl http://localhost:3000/token/100000/1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa/user123/user@example.com
```

#### Response

```json
{
  "code": 0,
  "status": "success",
  "description": "Token generated successfully",
  "data": {
    "token": "U2FsdGVkX1+abc123..."
  }
}
```

#### Token Characteristics

- Tokens are **deterministic** - same parameters always produce the same token
- Tokens are **encrypted** using AES-256-CBC
- Tokens must be used with the **exact same parameters** when submitting transactions

---

### Get Active Addresses

Retrieve all active wallet addresses that can receive funds.

```http
GET /addy/active
```

#### Response

```json
{
  "addys": [
    {
      "id": 1,
      "walletId": 1,
      "indx": 0,
      "path": "m/44'/0'/0'/0/0",
      "addy": "addr_e1052eb56d75a62341491050e8405ccb",
      "hardened": false,
      "spent": false,
      "active": true,
      "balance": 100000000,
      "prevAddy": null,
      "nextAddy": null,
      "purpose": "OUT",
      "createdAt": "2024-01-15T10:00:00.000Z"
    }
  ]
}
```

| Field | Description |
|-------|-------------|
| `id` | Address ID |
| `walletId` | Parent wallet ID |
| `indx` | Derivation index |
| `path` | BIP44 derivation path |
| `addy` | Bitcoin address |
| `active` | Whether address is currently active |
| `spent` | Whether address has been spent from |
| `balance` | Current balance in satoshis |

---

### Submit Transaction

Submit a new transaction request for processing. Requires a valid authentication token.

```http
POST /transaction
```

#### Headers

| Header | Value | Description |
|--------|-------|-------------|
| `Content-Type` | `application/json` | Required |
| `Authorization` | `EKOINX <token>` | Authentication token from `/token` endpoint |

#### Request Body

```json
{
  "value": 100000,
  "addy": "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
  "userId": "user123",
  "email": "user@example.com"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `value` | number | Transaction value in satoshis |
| `addy` | string | Destination Bitcoin address |
| `userId` | string | User identifier (must match token) |
| `email` | string | User email (must match token) |

#### Example Request

```bash
TOKEN=$(curl -s http://localhost:3000/token/100000/1A1zP1.../user123/user@example.com | jq -r '.data.token')

curl -X POST http://localhost:3000/transaction \
  -H "Content-Type: application/json" \
  -H "Authorization: EKOINX $TOKEN" \
  -d '{
    "value": 100000,
    "addy": "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
    "userId": "user123",
    "email": "user@example.com"
  }'
```

#### Success Response

```json
{
  "code": 0,
  "status": "success",
  "description": "Transaction received",
  "data": null
}
```

#### Error Responses

| Status | Description |
|--------|-------------|
| `400` | Missing/invalid authorization header or body parameters |
| `401` | Invalid or mismatched token |
| `500` | Server error |

---

### Dispatcher Status

Check the current status of the transaction dispatcher.

```http
GET /dispatcher/status
```

#### Response

```json
{
  "running": true,
  "message": "Dispatcher already running"
}
```

---

### Trigger Dispatcher

Manually trigger the dispatcher to process pending transactions immediately.

```http
POST /dispatcher/run
```

#### Response

```json
{
  "code": 0,
  "status": "success",
  "description": "Dispatcher executed",
  "data": {
    "message": "No pending transactions"
  }
}
```

Possible `data.message` values:
- `"No pending transactions"` - No transactions waiting
- `"No active address available"` - No funded address to send from
- `"Insufficient balance"` - Not enough funds for pending transactions
- Transaction result object on success

---

### Start Dispatcher

Start the automatic periodic dispatcher.

```http
POST /dispatcher/start
```

#### Response

```json
{
  "code": 0,
  "status": "success",
  "description": "Dispatcher started",
  "data": null
}
```

---

### Stop Dispatcher

Stop the automatic periodic dispatcher.

```http
POST /dispatcher/stop
```

#### Response

```json
{
  "code": 0,
  "status": "success",
  "description": "Dispatcher stopped",
  "data": null
}
```

## Authentication

### Token-Based Security

The API uses a token-based authentication system to ensure transaction integrity:

1. **Token Generation**: Client generates a token by calling `/token` with transaction parameters
2. **Token Encryption**: The token is encrypted using AES-256-CBC with the address as the key
3. **Token Verification**: When submitting, the server regenerates the token and compares
4. **Parameter Binding**: Tokens are bound to specific transaction parameters and cannot be reused

### Security Flow

```
Client                                  Server
  |                                       |
  |  GET /token/1000/addr/user/email      |
  |-------------------------------------->|
  |                                       |
  |  { token: "encrypted_token" }         |
  |<--------------------------------------|
  |                                       |
  |  POST /transaction                    |
  |  Authorization: EKOINX encrypted_token|
  |  Body: { value, addy, userId, email } |
  |-------------------------------------->|
  |                                       |
  |  Verify: regenerate token, compare    |
  |                                       |
  |  { status: "success" }                |
  |<--------------------------------------|
```

## Transaction Flow

### Complete Lifecycle

```
1. TOKEN GENERATION
   Client → GET /token/:value/:addy/:userId/:email
   Client ← { token: "..." }

2. TRANSACTION SUBMISSION
   Client → POST /transaction (with token + body)
   Server: Verify token, save request with status "PENDING"
   Client ← { status: "success" }

3. BATCH PROCESSING (Dispatcher)
   Server: Fetch pending requests (up to TRANSACTION_BATCH_LIMIT)
   Server: Calculate total amount and fees
   Server: Build and sign transaction
   Server: Broadcast to blockchain network

4. STATUS UPDATE
   Server: Update requests from "PENDING" to "PUSHED"
   Server: Store transaction hash
   Server: Generate new receiving address
   Server: Update address balances
```

### Transaction Statuses

| Status | Description |
|--------|-------------|
| `PENDING` | Transaction received, awaiting processing |
| `PUSHED` | Transaction broadcast to blockchain |
| `CONFIRMED` | Transaction confirmed on blockchain |
| `FAILED` | Transaction failed |

## Dispatcher System

The dispatcher automatically processes pending transactions in batches.

### How It Works

1. Runs at configured interval (`DISPATCHER_INTERVAL_MS`)
2. Fetches up to `TRANSACTION_BATCH_LIMIT` pending requests
3. Calculates total amount + network fees
4. Checks if current address has sufficient balance
5. Builds transaction with all outputs
6. Broadcasts to blockchain
7. Updates all request statuses
8. Generates new receiving address

### Configuration

```bash
# Enable automatic processing
DISPATCHER_ENABLED=true

# Process every 60 seconds
DISPATCHER_INTERVAL_MS=60000

# Max 10 transactions per batch
TRANSACTION_BATCH_LIMIT=10
```

### Manual Control

```bash
# Check status
curl http://localhost:3000/dispatcher/status

# Process now
curl -X POST http://localhost:3000/dispatcher/run

# Stop automatic processing
curl -X POST http://localhost:3000/dispatcher/stop

# Resume automatic processing
curl -X POST http://localhost:3000/dispatcher/start
```

## Error Handling

### Error Response Format

```json
{
  "code": 2,
  "status": "failed",
  "description": "Error message here",
  "data": {
    "errors": [
      {
        "field": "authorization",
        "message": "must have required property 'authorization'",
        "keyword": "required"
      }
    ]
  }
}
```

### Common Errors

| HTTP Status | Description | Solution |
|-------------|-------------|----------|
| `400` | Bad Request | Check request body and headers |
| `400` | Missing required field | Include all required fields |
| `400` | Invalid authorization format | Use `EKOINX <token>` format |
| `401` | Unauthorized | Token doesn't match parameters |
| `500` | Internal Server Error | Check server logs |

## Project Structure

```
ekoinx-btc-server/
├── src/
│   ├── app.ts                 # Fastify application builder
│   ├── server.ts              # Server entry point
│   ├── config/
│   │   └── index.ts           # Environment configuration
│   ├── constants/
│   │   └── index.ts           # Application constants
│   ├── models/
│   │   ├── address.ts         # Address model
│   │   ├── request.ts         # Transaction request model
│   │   ├── transaction.ts     # Transaction model
│   │   └── wallet.ts          # Wallet model
│   ├── plugins/
│   │   ├── database.ts        # Database connection plugin
│   │   ├── dispatcher.ts      # Dispatcher plugin
│   │   └── swagger.ts         # Swagger documentation plugin
│   ├── routes/
│   │   ├── address.ts         # Address routes
│   │   ├── dispatcher.ts      # Dispatcher routes
│   │   ├── health.ts          # Health check route
│   │   ├── token.ts           # Token generation route
│   │   └── transaction.ts     # Transaction submission route
│   ├── services/
│   │   ├── address.ts         # Address business logic
│   │   ├── bitcoin.ts         # Bitcoin utilities
│   │   ├── dispatcher.ts      # Dispatcher business logic
│   │   ├── init.ts            # System initialization
│   │   ├── token.ts           # Token generation/verification
│   │   └── transaction.ts     # Transaction business logic
│   ├── schemas/
│   │   └── common.ts          # JSON schema definitions
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces
│   └── utils/
│       ├── crypto.ts          # Encryption utilities
│       └── helpers.ts         # Helper functions
├── tests/
│   ├── setup.ts               # Test configuration
│   ├── unit/                  # Unit tests
│   └── integration/           # Integration tests
├── .env.example               # Environment template
├── package.json
├── tsconfig.json
└── jest.config.js
```

## Testing

### Run All Tests

```bash
npm test
```

### Run Specific Tests

```bash
npm run test:unit        # Unit tests only
npm run test:integration # Integration tests only
```

### Test Coverage

Tests cover:
- Token generation and verification
- Transaction submission and validation
- Dispatcher processing logic
- Address management
- Health checks
- API error handling

## Security

### Best Practices

1. **Environment Variables**
   - Never commit `.env` files
   - Use `.env.example` as template
   - Set restrictive file permissions

2. **Mnemonic Security**
   - Keep `WALLET_MNEMONIC` secret
   - Use hardware security modules (HSM) in production
   - Rotate credentials regularly

3. **API Security**
   - Use HTTPS in production
   - Implement rate limiting
   - Monitor for suspicious activity

4. **Database Security**
   - Encrypt database at rest
   - Regular backups
   - Restrict file access

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure HTTPS/TLS
- [ ] Set strong `WALLET_MNEMONIC`
- [ ] Configure proper `BLOCKCHAIN_API_TOKEN`
- [ ] Set appropriate `DISPATCHER_INTERVAL_MS`
- [ ] Enable database encryption
- [ ] Set up monitoring and alerting
- [ ] Configure log aggregation
- [ ] Implement rate limiting
- [ ] Set up regular backups

## Scripts

| Script | Description |
|--------|-------------|
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run production server |
| `npm run dev` | Run development server with ts-node |
| `npm test` | Run all tests with coverage |
| `npm run test:unit` | Run unit tests only |
| `npm run test:integration` | Run integration tests only |
| `npm run clean` | Remove `dist/` directory |

## License

ISC

## Support

For issues and feature requests, please open an issue on the repository.