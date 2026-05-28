const { API_CODE, API_MESSAGE } = require('../../miniprogram/constants/api');

describe('constants/api', () => {
  describe('API_CODE', () => {
    it('should have SUCCESS code', () => {
      expect(API_CODE.SUCCESS).toBe(0);
    });

    it('should have UNAUTHORIZED code', () => {
      expect(API_CODE.UNAUTHORIZED).toBe(401);
    });

    it('should have FORBIDDEN code', () => {
      expect(API_CODE.FORBIDDEN).toBe(403);
    });

    it('should have BIZ_ERROR code', () => {
      expect(API_CODE.BIZ_ERROR).toBe(1000);
    });
  });

  describe('API_MESSAGE', () => {
    it('should have DEFAULT_ERROR message', () => {
      expect(API_MESSAGE.DEFAULT_ERROR).toBeDefined();
      expect(typeof API_MESSAGE.DEFAULT_ERROR).toBe('string');
    });

    it('should have NETWORK_ERROR message', () => {
      expect(API_MESSAGE.NETWORK_ERROR).toBeDefined();
      expect(typeof API_MESSAGE.NETWORK_ERROR).toBe('string');
    });

    it('should have UNAUTHORIZED message', () => {
      expect(API_MESSAGE.UNAUTHORIZED).toBeDefined();
      expect(typeof API_MESSAGE.UNAUTHORIZED).toBe('string');
    });

    it('should have FORBIDDEN message', () => {
      expect(API_MESSAGE.FORBIDDEN).toBeDefined();
      expect(typeof API_MESSAGE.FORBIDDEN).toBe('string');
    });
  });
});
