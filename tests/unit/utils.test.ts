import * as helpers from '../../src/utils/helpers';
import * as crypto from '../../src/utils/crypto';

describe('Helpers', () => {
  describe('success', () => {
    it('should return success response', () => {
      const res = helpers.success('Test', { id: 1 });
      expect(res.code).toBe(0);
      expect(res.status).toBe('success');
      expect(res.description).toBe('Test');
      expect(res.data).toEqual({ id: 1 });
    });

    it('should handle null data', () => {
      const res = helpers.success('OK');
      expect(res.data).toBeNull();
    });
  });

  describe('error', () => {
    it('should return error response', () => {
      const res = helpers.error('Failed', { reason: 'invalid' });
      expect(res.code).toBe(2);
      expect(res.status).toBe('failed');
    });
  });

  describe('validateTransactionData', () => {
    it('should return true for valid data', () => {
      expect(helpers.validateTransactionData({
        value: 1000,
        addy: 'addr123',
        userId: 'user1',
        email: 'test@test.com'
      })).toBe(true);
    });

    it('should return false for missing fields', () => {
      expect(helpers.validateTransactionData({ value: 1000 })).toBe(false);
      expect(helpers.validateTransactionData({})).toBe(false);
    });
  });

  describe('twoDigits', () => {
    it('should pad single digits', () => {
      expect(helpers.twoDigits(5)).toBe('05');
      expect(helpers.twoDigits(0)).toBe('00');
    });

    it('should not pad double digits', () => {
      expect(helpers.twoDigits(15)).toBe('15');
    });
  });

  describe('PENDING constant', () => {
    it('should be PENDING', () => {
      expect(helpers.PENDING).toBe('PENDING');
    });
  });
});

describe('Crypto', () => {
  const key = 'My32charPasswordAndInitVectorStr';

  describe('encrypt/decrypt', () => {
    it('should encrypt and decrypt text', () => {
      const plain = 'Hello World';
      const encrypted = crypto.encrypt(plain, key);
      expect(encrypted).not.toBe(plain);
      expect(crypto.decrypt(encrypted, key)).toBe(plain);
    });

    it('should produce consistent encryption', () => {
      const plain = 'Test';
      expect(crypto.encrypt(plain, key)).toBe(crypto.encrypt(plain, key));
    });
  });
});