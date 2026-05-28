describe('utils/router', () => {
  const router = require('../../miniprogram/utils/router');

  beforeEach(() => {
    jest.clearAllMocks();
    // Default: success callbacks
    wx.navigateTo.mockImplementation((opts) => opts.success && opts.success());
    wx.redirectTo.mockImplementation((opts) => opts.success && opts.success());
    wx.reLaunch.mockImplementation((opts) => opts.success && opts.success());
    wx.switchTab.mockImplementation((opts) => opts.success && opts.success());
    wx.navigateBack.mockImplementation((opts) => opts.success && opts.success());
  });

  describe('buildUrl', () => {
    it('returns path without query when no params', () => {
      expect(router.buildUrl('/pages/home/index')).toBe('/pages/home/index');
    });

    it('returns path without query when params is empty', () => {
      expect(router.buildUrl('/pages/home/index', {})).toBe('/pages/home/index');
    });

    it('appends encoded query params', () => {
      const result = router.buildUrl('/pages/detail/index', { id: 123, name: 'hello world' });
      expect(result).toBe('/pages/detail/index?id=123&name=hello%20world');
    });

    it('filters out undefined values', () => {
      const result = router.buildUrl('/path', { a: 1, b: undefined });
      expect(result).toBe('/path?a=1');
    });

    it('filters out null values', () => {
      const result = router.buildUrl('/path', { a: 1, b: null });
      expect(result).toBe('/path?a=1');
    });

    it('filters out empty string values', () => {
      const result = router.buildUrl('/path', { a: 'ok', b: '' });
      expect(result).toBe('/path?a=ok');
    });

    it('keeps zero and false as valid values', () => {
      const result = router.buildUrl('/path', { a: 0, b: false });
      expect(result).toBe('/path?a=0&b=false');
    });
  });

  describe('navigateTo', () => {
    it('calls wx.navigateTo with built URL and resolves', async () => {
      await router.navigateTo('/pages/detail/index', { id: 1 });
      expect(wx.navigateTo).toHaveBeenCalledWith(
        expect.objectContaining({ url: '/pages/detail/index?id=1' })
      );
    });

    it('rejects when wx.navigateTo fails', async () => {
      wx.navigateTo.mockImplementation((opts) => opts.fail && opts.fail({ errMsg: 'fail' }));
      await expect(router.navigateTo('/fail')).rejects.toEqual({ errMsg: 'fail' });
    });
  });

  describe('redirectTo', () => {
    it('calls wx.redirectTo with built URL and resolves', async () => {
      await router.redirectTo('/pages/login/index', { redirect: '/home' });
      expect(wx.redirectTo).toHaveBeenCalledWith(
        expect.objectContaining({ url: '/pages/login/index?redirect=%2Fhome' })
      );
    });

    it('rejects when wx.redirectTo fails', async () => {
      wx.redirectTo.mockImplementation((opts) => opts.fail && opts.fail({ errMsg: 'fail' }));
      await expect(router.redirectTo('/fail')).rejects.toEqual({ errMsg: 'fail' });
    });
  });

  describe('reLaunch', () => {
    it('calls wx.reLaunch with built URL and resolves', async () => {
      await router.reLaunch('/pages/home/index');
      expect(wx.reLaunch).toHaveBeenCalledWith(
        expect.objectContaining({ url: '/pages/home/index' })
      );
    });

    it('rejects when wx.reLaunch fails', async () => {
      wx.reLaunch.mockImplementation((opts) => opts.fail && opts.fail({ errMsg: 'fail' }));
      await expect(router.reLaunch('/fail')).rejects.toEqual({ errMsg: 'fail' });
    });
  });

  describe('switchTab', () => {
    it('calls wx.switchTab with path only (no params)', async () => {
      await router.switchTab('/pages/dashboard/index');
      expect(wx.switchTab).toHaveBeenCalledWith(
        expect.objectContaining({ url: '/pages/dashboard/index' })
      );
    });

    it('rejects when wx.switchTab fails', async () => {
      wx.switchTab.mockImplementation((opts) => opts.fail && opts.fail({ errMsg: 'fail' }));
      await expect(router.switchTab('/fail')).rejects.toEqual({ errMsg: 'fail' });
    });
  });

  describe('navigateBack', () => {
    it('calls wx.navigateBack with default delta=1', async () => {
      await router.navigateBack();
      expect(wx.navigateBack).toHaveBeenCalledWith(
        expect.objectContaining({ delta: 1 })
      );
    });

    it('calls wx.navigateBack with custom delta', async () => {
      await router.navigateBack(3);
      expect(wx.navigateBack).toHaveBeenCalledWith(
        expect.objectContaining({ delta: 3 })
      );
    });

    it('rejects when wx.navigateBack fails', async () => {
      wx.navigateBack.mockImplementation((opts) => opts.fail && opts.fail({ errMsg: 'fail' }));
      await expect(router.navigateBack()).rejects.toEqual({ errMsg: 'fail' });
    });
  });

  describe('navigateToSmart', () => {
    it('uses switchTab for tab routes', async () => {
      await router.navigateToSmart('/pages/dashboard/index');
      expect(wx.switchTab).toHaveBeenCalledWith(
        expect.objectContaining({ url: '/pages/dashboard/index' })
      );
      expect(wx.navigateTo).not.toHaveBeenCalled();
    });

    it('uses switchTab for profile tab route', async () => {
      await router.navigateToSmart('/pages/profile/index');
      expect(wx.switchTab).toHaveBeenCalledWith(
        expect.objectContaining({ url: '/pages/profile/index' })
      );
    });

    it('uses navigateTo for non-tab routes', async () => {
      await router.navigateToSmart('/pages/detail/index', { id: 5 });
      expect(wx.navigateTo).toHaveBeenCalledWith(
        expect.objectContaining({ url: '/pages/detail/index?id=5' })
      );
      expect(wx.switchTab).not.toHaveBeenCalled();
    });
  });
});
