const { setStorage, getStorage, removeStorage, clearStorage } = require('../../miniprogram/utils/storage');

describe('miniprogram/utils/storage', function () {
  beforeEach(function () {
    wx.setStorageSync.mockClear();
    wx.getStorageSync.mockClear().mockReturnValue(undefined);
    wx.removeStorageSync.mockClear();
    wx.clearStorageSync.mockClear();
  });

  describe('setStorage', function () {
    it('should call wx.setStorageSync with correct key and value', function () {
      setStorage('token', 'abc123');
      expect(wx.setStorageSync).toHaveBeenCalledWith('token', 'abc123');
    });

    it('should throw through to caller when wx.setStorageSync throws', function () {
      wx.setStorageSync.mockImplementation(function () {
        throw new Error('storage quota exceeded');
      });
      expect(function () {
        setStorage('key', 'value');
      }).toThrow('storage quota exceeded');
    });
  });

  describe('getStorage', function () {
    it('should return value from wx.getStorageSync', function () {
      wx.getStorageSync.mockReturnValue('stored-value');
      const result = getStorage('myKey');
      expect(wx.getStorageSync).toHaveBeenCalledWith('myKey');
      expect(result).toBe('stored-value');
    });

    it('should return undefined when wx.getStorageSync returns undefined (key not found)', function () {
      // Note: WeChat returns undefined for non-existent keys, but the production
      // getStorage only checks for empty string (value === ''). This means
      // undefined values pass through without triggering the defaultValue fallback.
      // This documents current production behavior.
      wx.getStorageSync.mockReturnValue(undefined);
      const result = getStorage('missingKey', 'fallback');
      expect(result).toBeUndefined();
    });

    it('should return defaultValue when wx.getStorageSync returns empty string', function () {
      // The production code explicitly treats empty string as "no value"
      // via the check: value === '' ? defaultValue : value
      wx.getStorageSync.mockReturnValue('');
      const result = getStorage('emptyKey', 'fallback');
      expect(result).toBe('fallback');
    });

    it('should return null as default defaultValue when wx.getStorageSync returns empty string', function () {
      wx.getStorageSync.mockReturnValue('');
      const result = getStorage('missingKey');
      expect(result).toBeNull();
    });

    it('should return defaultValue when wx.getStorageSync throws an error', function () {
      wx.getStorageSync.mockImplementation(function () {
        throw new Error('storage error');
      });
      const result = getStorage('errorKey', 'safe');
      expect(result).toBe('safe');
    });
  });

  describe('removeStorage', function () {
    it('should call wx.removeStorageSync with correct key', function () {
      removeStorage('token');
      expect(wx.removeStorageSync).toHaveBeenCalledWith('token');
    });

    it('should throw through to caller when wx.removeStorageSync throws', function () {
      wx.removeStorageSync.mockImplementation(function () {
        throw new Error('storage not found');
      });
      expect(function () {
        removeStorage('key');
      }).toThrow('storage not found');
    });
  });

  describe('clearStorage', function () {
    it('should call wx.clearStorageSync', function () {
      clearStorage();
      expect(wx.clearStorageSync).toHaveBeenCalled();
    });
  });
});
