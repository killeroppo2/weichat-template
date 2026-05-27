const { hasPermission } = require('../../miniprogram/utils/permission');

describe('utils/permission', () => {
  describe('hasPermission', () => {
    it('returns true when permissionCode is in the permissions array', () => {
      expect(hasPermission('admin', ['admin', 'user', 'editor'])).toBe(true);
    });

    it('returns false when permissionCode is NOT in the permissions array', () => {
      expect(hasPermission('admin', ['user', 'editor'])).toBe(false);
    });

    it('returns false with empty permissions array', () => {
      expect(hasPermission('admin', [])).toBe(false);
    });

    it('returns false with default permissions (no second argument)', () => {
      expect(hasPermission('admin')).toBe(false);
    });
  });
});
