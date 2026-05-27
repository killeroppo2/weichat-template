const { setStorage, getStorage, removeStorage, clearStorage } = require('../../miniprogram/utils/storage');

describe('miniprogram/utils/storage', function () {
  beforeEach(function () {
    wx.setStorageSync.mockClear();
    wx.getStorageSync.mockClear().mockReturnValue('');
    wx.removeStorageSync.mockClear();
    wx.clearStorageSync.mockClear();
  });

  describe('setStorage', function () {
    it('should call wx.setStorageSync with correct key and value', function () {
      setStorage('token', 'abc123');
      expect(wx.setStorageSync).toHaveBeenCalledWith('token', 'abc123');
    });
  });

  describe('getStorage', function () {
    it('should return value from wx.getStorageSync', function () {
      wx.getStorageSync.mockReturnValue('stored-value');
      const result = getStorage('myKey');
      expect(wx.getStorageSync).toHaveBeenCalledWith('myKey');
      expect(result).toBe('stored-value');
    });

    it('should return defaultValue when wx.getStorageSync returns empty string', function () {
      wx.getStorageSync.mockReturnValue('');
      const result = getStorage('missingKey', 'fallback');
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
  });

  describe('clearStorage', function () {
    it('should call wx.clearStorageSync', function () {
      clearStorage();
      expect(wx.clearStorageSync).toHaveBeenCalled();
    });
  });
});
