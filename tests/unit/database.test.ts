import { sequelize, Address, Request, Transaction, Wallet, init } from '../../src/models';
import * as addressService from '../../src/services/address';
import * as transactionService from '../../src/services/transaction';
import { PENDING } from '../../src/utils/helpers';

describe('Database', () => {
  beforeAll(async () => {
    await init();
  });

  beforeEach(async () => {
    await Request.destroy({ where: {}, force: true });
    await Address.destroy({ where: {}, force: true });
    await Transaction.destroy({ where: {}, force: true });
    await Wallet.destroy({ where: {}, force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('Address Service', () => {
    it('should get active addresses', async () => {
      const wallet = await Wallet.create({
        name: 'Test', hd: true, xpub: 'xpub', addresses: 1
      });
      await Address.create({
        walletId: wallet.id, indx: 0, path: "m/0'/0/0",
        addy: 'active_addr', active: true, spent: false
      });

      const result = await addressService.getActive();
      expect(result.length).toBe(1);
      expect(result[0].addy).toBe('active_addr');
    });

    it('should get current address', async () => {
      const wallet = await Wallet.create({
        name: 'Test', hd: true, xpub: 'xpub', addresses: 1
      });
      await Address.create({
        walletId: wallet.id, indx: 0, path: "m/0'/0/0",
        addy: 'current', active: true, spent: false, balance: 1000
      });

      const result = await addressService.getCurrent();
      expect(result?.addy).toBe('current');
    });

    it('should update address', async () => {
      const wallet = await Wallet.create({
        name: 'Test', hd: true, xpub: 'xpub', addresses: 1
      });
      const addr = await Address.create({
        walletId: wallet.id, indx: 0, path: "m/0'/0/0",
        addy: 'test', active: true, spent: false, balance: 1000
      });

      await addressService.update({ balance: 0, spent: true }, { id: addr.id });

      const updated = await Address.findByPk(addr.id);
      expect(updated?.balance).toBe(0);
      expect(updated?.spent).toBe(true);
    });
  });

  describe('Transaction Service', () => {
    it('should get pending batch', async () => {
      await Request.create({
        addy: 'addr1', value: 1000, userId: 'u1',
        email: 't@t.com', status: PENDING, ip: '127.0.0.1', ref: 'ref1'
      });
      await Request.create({
        addy: 'addr2', value: 2000, userId: 'u2',
        email: 't@t.com', status: 'PUSHED', ip: '127.0.0.1', ref: 'ref2'
      });

      const result = await transactionService.getPendingBatch();
      expect(result.length).toBe(1);
      expect(result[0].status).toBe(PENDING);
    });

    it('should save transaction', async () => {
      const result = await transactionService.saveTransaction({
        addys: 'a,b', value: 1000, hash: 'hash1', hex: 'hex1', status: 'PUSHED'
      });
      expect(result.id).toBeDefined();
    });
  });
});