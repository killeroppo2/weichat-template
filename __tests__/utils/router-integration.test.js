describe('utils/router guard integration', () => {
  let router;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetModules();
    wx.navigateTo.mockImplementation((opts) => opts.success && opts.success());
    wx.redirectTo.mockImplementation((opts) => opts.success && opts.success());
    wx.reLaunch.mockImplementation((opts) => opts.success && opts.success());
    getCurrentPages.mockReturnValue([{ route: 'pages/current/index' }]);
    router = require('../../miniprogram/utils/router');
  });

  afterEach(() => {
    jest.resetModules();
  });

  it('exports guardChain', () => {
    expect(router.guardChain).toBeDefined();
    expect(typeof router.guardChain.beforeEach).toBe('function');
  });

  it('navigateTo runs beforeEach guards and passes', async () => {
    const guard = jest.fn().mockReturnValue(true);
    router.guardChain.beforeEach(guard);

    await router.navigateTo('/pages/target/index');
    expect(guard).toHaveBeenCalledWith('/pages/target/index', '/pages/current/index');
    expect(wx.navigateTo).toHaveBeenCalled();
  });

  it('navigateTo is cancelled when guard returns false', async () => {
    router.guardChain.beforeEach(function () { return false; });

    await expect(router.navigateTo('/pages/target/index'))
      .rejects.toEqual({ errMsg: 'navigation cancelled by guard' });
    expect(wx.navigateTo).not.toHaveBeenCalled();
  });

  it('navigateTo redirects when guard returns a path string', async () => {
    router.guardChain.beforeEach(function () { return '/pages/login/index'; });

    await router.navigateTo('/pages/protected/index');
    expect(wx.navigateTo).toHaveBeenCalledWith(
      expect.objectContaining({ url: '/pages/login/index' })
    );
  });

  it('redirectTo runs guards', async () => {
    const guard = jest.fn().mockReturnValue(true);
    router.guardChain.beforeEach(guard);

    await router.redirectTo('/pages/other/index');
    expect(guard).toHaveBeenCalled();
    expect(wx.redirectTo).toHaveBeenCalled();
  });

  it('reLaunch runs guards', async () => {
    const guard = jest.fn().mockReturnValue(true);
    router.guardChain.beforeEach(guard);

    await router.reLaunch('/pages/reset/index');
    expect(guard).toHaveBeenCalled();
    expect(wx.reLaunch).toHaveBeenCalled();
  });

  it('afterEach hooks run after successful navigation', async () => {
    const hook = jest.fn();
    router.guardChain.afterEach(hook);

    await router.navigateTo('/pages/dest/index');
    expect(hook).toHaveBeenCalledWith('/pages/dest/index', '/pages/current/index');
  });

  it('getCurrentRoute returns empty when no pages', async () => {
    getCurrentPages.mockReturnValue([]);
    const guard = jest.fn().mockReturnValue(true);
    router.guardChain.beforeEach(guard);

    await router.navigateTo('/pages/x/index');
    expect(guard).toHaveBeenCalledWith('/pages/x/index', '');
  });
});
