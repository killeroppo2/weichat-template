const { AUTH_MODE } = require('../../miniprogram/constants/auth');

describe('constants/auth', () => {
  describe('AUTH_MODE', () => {
    it('should have MOCK mode', () => {
      expect(AUTH_MODE.MOCK).toBe('mock');
    });

    it('should have WECHAT mode', () => {
      expect(AUTH_MODE.WECHAT).toBe('wechat');
    });
  });
});
