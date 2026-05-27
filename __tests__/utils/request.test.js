jest.mock('../../miniprogram/config/index', () => ({
  getRuntimeConfig: jest.fn().mockReturnValue({
    api: {
      baseUrl: 'https://api.example.com',
      timeout: 15000
    }
  })
}));

jest.mock('../../miniprogram/services/user', () => ({
  getCachedUserSession: jest.fn()
}));

jest.mock('../../miniprogram/constants/routes', () => ({
  ROUTES: {
    LOGIN: '/pages/login/index',
    HOME: '/pages/index/index'
  }
}));

const { request, normalizeUrl, buildHeaders } = require('../../miniprogram/utils/request');
const { getCachedUserSession } = require('../../miniprogram/services/user');
const { API_CODE, API_MESSAGE } = require('../../miniprogram/constants/api');

describe('utils/request', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getCachedUserSession.mockReturnValue(null);
    getCurrentPages.mockReturnValue([{ route: 'pages/current/index' }]);
  });

  describe('normalizeUrl', () => {
    it('returns empty string when url is empty', () => {
      expect(normalizeUrl('https://api.com', '')).toBe('');
    });

    it('returns empty string when url is null/undefined', () => {
      expect(normalizeUrl('https://api.com', null)).toBe('');
      expect(normalizeUrl('https://api.com', undefined)).toBe('');
    });

    it('returns absolute URL as-is (http)', () => {
      expect(normalizeUrl('https://api.com', 'http://other.com/path')).toBe('http://other.com/path');
    });

    it('returns absolute URL as-is (https)', () => {
      expect(normalizeUrl('https://api.com', 'https://other.com/path')).toBe('https://other.com/path');
    });

    it('returns relative url as-is when baseUrl is empty', () => {
      expect(normalizeUrl('', '/api/users')).toBe('/api/users');
    });

    it('concatenates baseUrl and relative url', () => {
      expect(normalizeUrl('https://api.com', '/users')).toBe('https://api.com/users');
    });

    it('handles trailing slash on baseUrl', () => {
      expect(normalizeUrl('https://api.com/', '/users')).toBe('https://api.com/users');
    });

    it('handles no leading slash on url', () => {
      expect(normalizeUrl('https://api.com', 'users')).toBe('https://api.com/users');
    });

    it('handles both trailing and no leading slash', () => {
      expect(normalizeUrl('https://api.com/', 'users')).toBe('https://api.com/users');
    });
  });

  describe('buildHeaders', () => {
    it('returns default content-type header', () => {
      const result = buildHeaders();
      expect(result['content-type']).toBe('application/json');
    });

    it('merges custom headers', () => {
      const result = buildHeaders({ 'X-Custom': 'test' });
      expect(result['X-Custom']).toBe('test');
      expect(result['content-type']).toBe('application/json');
    });

    it('does not attach Authorization when withAuth is false', () => {
      getCachedUserSession.mockReturnValue({ openid: 'abc' });
      const result = buildHeaders({}, false);
      expect(result.Authorization).toBeUndefined();
    });

    it('attaches Authorization when withAuth is true and session exists', () => {
      getCachedUserSession.mockReturnValue({ openid: 'user123' });
      const result = buildHeaders({}, true);
      expect(result.Authorization).toBe('Bearer user123');
    });

    it('does not attach Authorization when withAuth is true but no session', () => {
      getCachedUserSession.mockReturnValue(null);
      const result = buildHeaders({}, true);
      expect(result.Authorization).toBeUndefined();
    });

    it('does not attach Authorization when session has no openid', () => {
      getCachedUserSession.mockReturnValue({ openid: '' });
      const result = buildHeaders({}, true);
      expect(result.Authorization).toBeUndefined();
    });
  });

  describe('request', () => {
    it('resolves with data on success (statusCode 200, code 0)', async () => {
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 200, data: { code: 0, data: { id: 1 } } });
      });

      const result = await request({ url: '/api/items' });
      expect(result).toEqual({ id: 1 });
      expect(wx.request).toHaveBeenCalledWith(
        expect.objectContaining({
          url: 'https://api.example.com/api/items',
          method: 'GET'
        })
      );
    });

    it('uses provided method, data, and timeout', async () => {
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 200, data: { code: 0, data: {} } });
      });

      await request({ url: '/api/items', method: 'POST', data: { name: 'test' }, timeout: 5000 });
      expect(wx.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'POST',
          data: { name: 'test' },
          timeout: 5000
        })
      );
    });

    it('handles 401 status by calling handleUnauthorized', async () => {
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 401, data: { code: 401, message: 'Unauthorized' } });
      });

      await expect(request({ url: '/api/secure' })).rejects.toEqual(
        expect.objectContaining({ statusCode: 401 })
      );
      expect(wx.showToast).toHaveBeenCalledWith(
        expect.objectContaining({ title: expect.any(String) })
      );
      expect(wx.navigateTo).toHaveBeenCalledWith(
        expect.objectContaining({
          url: expect.stringContaining('/pages/login/index')
        })
      );
    });

    it('rejects with NETWORK_ERROR on network failure', async () => {
      wx.request.mockImplementation((opts) => {
        opts.fail({ errMsg: 'request:fail' });
      });

      await expect(request({ url: '/api/data' })).rejects.toEqual(
        expect.objectContaining({ message: API_MESSAGE.NETWORK_ERROR })
      );
    });

    it('normalizes non-standard response payloads (no code field)', async () => {
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 200, data: { items: [1, 2, 3] } });
      });

      const result = await request({ url: '/api/list' });
      expect(result).toEqual({ items: [1, 2, 3] });
    });

    it('rejects with error when response has biz error code', async () => {
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 200, data: { code: 1000, message: 'Biz error' } });
      });

      await expect(request({ url: '/api/action' })).rejects.toEqual(
        expect.objectContaining({ message: 'Biz error' })
      );
    });

    it('handles empty getCurrentPages in handleUnauthorized', async () => {
      getCurrentPages.mockReturnValue([]);
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 401, data: { code: 401 } });
      });

      await expect(request({ url: '/api/secure' })).rejects.toBeDefined();
      expect(wx.navigateTo).toHaveBeenCalledWith(
        expect.objectContaining({
          url: expect.stringContaining('/pages/login/index')
        })
      );
    });

    it('generates correct redirect URL with encoded current route on 401', async () => {
      const currentRoute = 'pages/orders/detail';
      getCurrentPages.mockReturnValue([{ route: currentRoute }]);
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 401, data: { code: 401 } });
      });

      await expect(request({ url: '/api/secure' })).rejects.toBeDefined();
      const expectedUrl = `/pages/login/index?redirect=${encodeURIComponent('/' + currentRoute)}`;
      expect(wx.navigateTo).toHaveBeenCalledWith(
        expect.objectContaining({ url: expectedUrl })
      );
    });

    it('passes withAuth header to buildHeaders', async () => {
      getCachedUserSession.mockReturnValue({ openid: 'tok123' });
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 200, data: { code: 0, data: {} } });
      });

      await request({ url: '/api/me', withAuth: true });
      expect(wx.request).toHaveBeenCalledWith(
        expect.objectContaining({
          header: expect.objectContaining({ Authorization: 'Bearer tok123' })
        })
      );
    });

    it('handles 403 status with forbidden message', async () => {
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 403, data: { code: 403 } });
      });

      await expect(request({ url: '/api/admin' })).rejects.toEqual(
        expect.objectContaining({ statusCode: 403, message: API_MESSAGE.FORBIDDEN })
      );
    });

    it('handles 500 status with default error message', async () => {
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 500, data: { code: 1000 } });
      });

      await expect(request({ url: '/api/fail' })).rejects.toEqual(
        expect.objectContaining({ statusCode: 500, message: API_MESSAGE.DEFAULT_ERROR })
      );
    });

    it('handles server error with msg field', async () => {
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 500, data: { code: 1000, msg: 'custom msg' } });
      });

      await expect(request({ url: '/api/fail' })).rejects.toEqual(
        expect.objectContaining({ message: 'custom msg' })
      );
    });

    it('handles UNAUTHORIZED code in response body (not just 401 status)', async () => {
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 200, data: { code: 401, message: 'token expired' } });
      });

      await expect(request({ url: '/api/check' })).rejects.toBeDefined();
      expect(wx.navigateTo).toHaveBeenCalledWith(
        expect.objectContaining({
          url: expect.stringContaining('/pages/login/index')
        })
      );
    });

    it('uses default timeout from config when not provided', async () => {
      wx.request.mockImplementation((opts) => {
        opts.success({ statusCode: 200, data: { code: 0, data: {} } });
      });

      await request({ url: '/api/test' });
      expect(wx.request).toHaveBeenCalledWith(
        expect.objectContaining({ timeout: 15000 })
      );
    });
  });
});
