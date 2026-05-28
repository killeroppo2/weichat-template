const { STORAGE_KEYS } = require('../../miniprogram/constants/storage');

describe('constants/storage', () => {
  describe('STORAGE_KEYS', () => {
    it('should have USER_SESSION key', () => {
      expect(STORAGE_KEYS.USER_SESSION).toBe('user_session');
    });

    it('should have USER_PROFILE key', () => {
      expect(STORAGE_KEYS.USER_PROFILE).toBe('user_profile');
    });

    it('should have APP_SETTINGS key', () => {
      expect(STORAGE_KEYS.APP_SETTINGS).toBe('app_settings');
    });
  });
});
