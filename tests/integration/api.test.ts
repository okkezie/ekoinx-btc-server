import { build } from '../../src/app';
import { sequelize, Address, Request, Wallet, init } from '../../src/models';
import * as tokenService from '../../src/services/token';
import * as initService from '../../src/services/init';
import { FastifyInstance } from 'fastify';
import { RESPONSE_STATUS, HEALTH_STATUS, DB_STATUS, MESSAGES } from '../../src/constants';

describe('API Integration Tests', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    await init();
    app = await build({ logger: false });
  });

  beforeEach(async () => {
    await Request.destroy({ where: {}, force: true });
    await Address.destroy({ where: {}, force: true });
    await Wallet.destroy({ where: {}, force: true });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await app.inject({ method: 'GET', url: '/health' });
      expect(res.statusCode).toBe(200);

      const body = JSON.parse(res.body);
      expect(body.status).toBe(HEALTH_STATUS.HEALTHY);
      expect(body.database).toBe(DB_STATUS.CONNECTED);
      expect(body.uptime).toBeDefined();
      expect(body.memory).toBeDefined();
    });
  });

  describe('GET /token/:value/:addy/:userId/:email', () => {
    it('should generate token', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/token/1000/1Mx1YPBLQJDAnzMGMS2JsBwz8X4QcSknPK/123/test@example.com'
      });

      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.code).toBe(0);
      expect(body.data.token).toBeDefined();
    });

    it('should be consistent', async () => {
      const url = '/token/1000/1Mx1YPBLQJDAnzMGMS2JsBwz8X4QcSknPK/123/test@example.com';
      const res1 = await app.inject({ method: 'GET', url });
      const res2 = await app.inject({ method: 'GET', url });

      expect(JSON.parse(res1.body).data.token).toBe(JSON.parse(res2.body).data.token);
    });
  });

  describe('GET /addy/active', () => {
    it('should return empty array when no addresses', async () => {
      const res = await app.inject({ method: 'GET', url: '/addy/active' });
      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.body).addys).toEqual([]);
    });

    it('should return active addresses', async () => {
      const wallet = await Wallet.create({
        name: 'Test', hd: true, xpub: 'xpub', addresses: 1
      });
      await Address.create({
        walletId: wallet.id, indx: 0, path: "m/0'/0/0",
        addy: 'active_test', active: true, spent: false, balance: 1000
      });

      const res = await app.inject({ method: 'GET', url: '/addy/active' });
      const body = JSON.parse(res.body);
      expect(body.addys.length).toBe(1);
    });

    it('should return initialized address after system init', async () => {
      // Initialize the system
      await initService.initialize();

      const res = await app.inject({ method: 'GET', url: '/addy/active' });
      const body = JSON.parse(res.body);
      
      expect(body.addys.length).toBe(1);
      expect(body.addys[0].active).toBe(true);
      expect(body.addys[0].spent).toBe(false);
    });
  });

  describe('POST /transaction', () => {
    it('should return 400 without auth header', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/transaction',
        headers: { 'Content-Type': 'application/json' },
        body: { value: 1000, addy: 'addr', userId: '1', email: 't@t.com' }
      });
      expect(res.statusCode).toBe(400);
    });

    it('should return 401 with invalid token', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/transaction',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'EKOINX invalid'
        },
        body: { value: 1000, addy: '1Mx1YPBLQJDAnzMGMS2JsBwz8X4QcSknPK', userId: '123', email: 'test@example.com' }
      });
      expect(res.statusCode).toBe(401);
    });

    it('should accept valid transaction', async () => {
      const data = {
        value: '1000',
        addy: '1Mx1YPBLQJDAnzMGMS2JsBwz8X4QcSknPK',
        userId: '123',
        email: 'test@example.com'
      };
      const token = tokenService.generate(data);

      const res = await app.inject({
        method: 'POST',
        url: '/transaction',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `EKOINX ${token}`
        },
        body: { value: 1000, addy: data.addy, userId: data.userId, email: data.email }
      });

      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.body).status).toBe(RESPONSE_STATUS.SUCCESS);
    });
  });

  describe('Dispatcher Routes', () => {
    it('GET /dispatcher/status should return status', async () => {
      const res = await app.inject({ method: 'GET', url: '/dispatcher/status' });
      expect(res.statusCode).toBe(200);
      
      const body = JSON.parse(res.body);
      expect(typeof body.running).toBe('boolean');
      expect(body.message).toBeDefined();
    });

    it('POST /dispatcher/run should execute dispatcher', async () => {
      const res = await app.inject({ method: 'POST', url: '/dispatcher/run' });
      expect(res.statusCode).toBe(200);
      
      const body = JSON.parse(res.body);
      expect(body.status).toBe(RESPONSE_STATUS.SUCCESS);
      expect(body.description).toBe(MESSAGES.DISPATCHER_EXECUTED);
    });

    it('POST /dispatcher/start should start dispatcher', async () => {
      const res = await app.inject({ method: 'POST', url: '/dispatcher/start' });
      expect(res.statusCode).toBe(200);
      
      const body = JSON.parse(res.body);
      expect(body.status).toBe(RESPONSE_STATUS.SUCCESS);
    });

    it('POST /dispatcher/stop should stop dispatcher', async () => {
      // First start it
      await app.inject({ method: 'POST', url: '/dispatcher/start' });
      
      const res = await app.inject({ method: 'POST', url: '/dispatcher/stop' });
      expect(res.statusCode).toBe(200);
      
      const body = JSON.parse(res.body);
      expect(body.status).toBe(RESPONSE_STATUS.SUCCESS);
    });
  });

  describe('GET /documentation', () => {
    it('should return swagger UI', async () => {
      const res = await app.inject({ method: 'GET', url: '/documentation/static/index.html' });
      expect(res.statusCode).toBe(200);
    });

    it('should return OpenAPI JSON', async () => {
      const res = await app.inject({ method: 'GET', url: '/documentation/json' });
      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.body).openapi).toBeDefined();
    });
  });
});