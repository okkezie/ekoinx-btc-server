import { sequelize, Address, Request, Wallet, init } from '../../src/models';
import * as dispatcherService from '../../src/services/dispatcher';
import { PENDING } from '../../src/utils/helpers';
import { MESSAGES } from '../../src/constants';

describe('Dispatcher Service', () => {
  beforeAll(async () => {
    await init();
  });

  beforeEach(async () => {
    await Request.destroy({ where: {}, force: true });
    await Address.destroy({ where: {}, force: true });
    await Wallet.destroy({ where: {}, force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('dispatch', () => {
    it('should return message when no pending transactions', async () => {
      const result = await dispatcherService.dispatch();
      expect(result.message).toBe(MESSAGES.NO_PENDING_TRANSACTIONS);
    });

    it('should return message when no active address available', async () => {
      // Create a pending request but no active address
      await Request.create({
        addy: 'addr1', value: 1000, userId: 'u1',
        email: 't@t.com', status: PENDING, ip: '127.0.0.1', ref: 'ref1'
      });

      const result = await dispatcherService.dispatch();
      expect(result.message).toBe(MESSAGES.NO_ACTIVE_ADDRESS);
    });

    it('should return message when insufficient balance', async () => {
      // Create wallet and address with low balance
      const wallet = await Wallet.create({
        name: 'Test', hd: true, xpub: 'xpub', addresses: 1
      });
      await Address.create({
        walletId: wallet.id, indx: 0, path: "m/0'/0/0",
        addy: 'active_addr', active: true, spent: false, balance: 100
      });

      // Create pending request with higher value
      await Request.create({
        addy: 'addr1', value: 1000, userId: 'u1',
        email: 't@t.com', status: PENDING, ip: '127.0.0.1', ref: 'ref1'
      });

      const result = await dispatcherService.dispatch();
      expect(result.message).toBe(MESSAGES.INSUFFICIENT_BALANCE);
    });
  });
});