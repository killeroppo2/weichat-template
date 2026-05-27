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

    it('should return defaultValue when wx.getStorageSync returns undefined (key not found)', function () {
      wx.getStorageSync.mockReturnValue(undefined);
      const result = getStorage('missingKey', 'fallback');
      expect(result).toBe('fallback');
    });

    it('should return defaultValue when wx.getStorageSync returns null', function () {
      wx.getStorageSync.mockReturnValue(null);
      const result = getStorage('nullKey', 'fallback');
      expect(result).toBe('fallback');
    });

    it('should return defaultValue when wx.getStorageSync returns empty string', function () {
      wx.getStorageSync.mockReturnValue('');
      const result = getStorage('emptyKey', 'fallback');
      expect(result).toBe('fallback');
    });

    it('should return 0 when wx.getStorageSync returns 0 (falsy but valid)', function () {
      wx.getStorageSync.mockReturnValue(0);
      const result = getStorage('zeroKey', 'fallback');
      expect(result).toBe(0);
    });

    it('should return false when wx.getStorageSync returns false (falsy but valid)', function () {
      wx.getStorageSync.mockReturnValue(false);
      const result = getStorage('falseKey', 'fallback');
      expect(result).toBe(false);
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
