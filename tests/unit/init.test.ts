import { sequelize, Address, Wallet, init } from '../../src/models';
import * as initService from '../../src/services/init';

describe('Init Service', () => {
  beforeAll(async () => {
    await init();
  });

  beforeEach(async () => {
    await Address.destroy({ where: {}, force: true });
    await Wallet.destroy({ where: {}, force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('initialize', () => {
    it('should create wallet and address when none exist', async () => {
      const result = await initService.initialize();
      
      expect(result.walletCreated).toBe(true);
      expect(result.addressCreated).toBe(true);
      expect(result.wallet).not.toBeNull();
      expect(result.address).not.toBeNull();
      expect(result.address?.active).toBe(true);
      expect(result.address?.spent).toBe(false);
    });

    it('should not create if active address exists', async () => {
      // First initialization
      await initService.initialize();

      // Second initialization should not create new ones
      const result = await initService.initialize();
      
      expect(result.walletCreated).toBe(false);
      expect(result.addressCreated).toBe(false);
      expect(result.address).not.toBeNull();
    });

    it('should create address with starting balance from config', async () => {
      const result = await initService.initialize();
      
      expect(result.address?.balance).toBeDefined();
      expect(typeof result.address?.balance).toBe('number');
    });
  });

  describe('isInitialized', () => {
    it('should return false when no active address exists', async () => {
      const result = await initService.isInitialized();
      expect(result).toBe(false);
    });

    it('should return true when active address exists', async () => {
      await initService.initialize();
      const result = await initService.isInitialized();
      expect(result).toBe(true);
    });
  });
});