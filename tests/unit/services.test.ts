import * as tokenService from '../../src/services/token';
import * as bitcoin from '../../src/services/bitcoin';

describe('Token Service', () => {
  const testData = {
    value: '1000',
    addy: '1Mx1YPBLQJDAnzMGMS2JsBwz8X4QcSknPK',
    userId: '123',
    email: 'test@example.com'
  };

  describe('generate', () => {
    it('should generate a token', () => {
      const token = tokenService.generate(testData);
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
    });

    it('should be consistent for same data', () => {
      const t1 = tokenService.generate(testData);
      const t2 = tokenService.generate(testData);
      expect(t1).toBe(t2);
    });

    it('should differ for different data', () => {
      const t1 = tokenService.generate(testData);
      const t2 = tokenService.generate({ ...testData, value: '2000' });
      expect(t1).not.toBe(t2);
    });
  });

  describe('verify', () => {
    it('should verify valid token', () => {
      const token = tokenService.generate(testData);
      expect(tokenService.verify(token, testData)).toBe(true);
    });

    it('should reject invalid token', () => {
      expect(tokenService.verify('invalid', testData)).toBe(false);
    });
  });
});

describe('Bitcoin Service', () => {
  describe('satoshiToBTC', () => {
    it('should convert correctly', () => {
      expect(bitcoin.satoshiToBTC(100000000)).toBe(1);
      expect(bitcoin.satoshiToBTC(50000000)).toBe(0.5);
      expect(bitcoin.satoshiToBTC(1)).toBe(0.00000001);
    });
  });

  describe('generateAddress', () => {
    it('should generate new address', () => {
      const current = { indx: 0, addy: 'addr0' };
      const newAddr = bitcoin.generateAddress(current);
      expect(newAddr).toBeDefined();
      expect(newAddr).not.toBe(current.addy);
    });

    it('should return null for undefined', () => {
      expect(bitcoin.generateAddress(null)).toBeNull();
    });
  });

  describe('generateRootAddress', () => {
    it('should generate root address', () => {
      const addr = bitcoin.generateRootAddress();
      expect(typeof addr).toBe('string');
    });

    it('should be consistent', () => {
      expect(bitcoin.generateRootAddress()).toBe(bitcoin.generateRootAddress());
    });
  });

  describe('calculateFee', () => {
    it('should calculate fee', async () => {
      const fee = await bitcoin.calculateFee(1, 2);
      expect(typeof fee).toBe('number');
      expect(fee).toBeGreaterThan(0);
    });
  });
});