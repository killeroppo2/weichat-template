jest.mock('../../miniprogram/config/index', () => ({
  getRuntimeConfig: jest.fn().mockReturnValue({
    api: {
      baseUrl: 'https://api.example.com',
      timeout: 15000
    }
  })
}));

jest.mock('../../miniprogram/utils/token-store', () => ({
  getCachedSession: jest.fn().mockReturnValue(null)
}));

jest.mock('../../miniprogram/constants/routes', () => ({
  ROUTES: {
    LOGIN: '/pages/login/index',
    HOME: '/pages/index/index'
  }
}));

describe('utils/request interceptors', () => {
  let requestModule;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetModules();

    jest.doMock('../../miniprogram/config/index', () => ({
      getRuntimeConfig: jest.fn().mockReturnValue({
        api: { baseUrl: 'https://api.example.com', timeout: 15000 }
      })
    }));
    jest.doMock('../../miniprogram/utils/token-store', () => ({
      getCachedSession: jest.fn().mockReturnValue(null)
    }));
    jest.doMock('../../miniprogram/constants/routes', () => ({
      ROUTES: { LOGIN: '/pages/login/index', HOME: '/pages/index/index' }
    }));

    requestModule = require('../../miniprogram/utils/request');

    wx.request.mockImplementation((opts) => {
      opts.success({ statusCode: 200, data: { code: 0, data: { ok: true } } });
    });
  });

  afterEach(() => {
    jest.resetModules();
  });

  it('exports requestInterceptors and responseInterceptors', () => {
    expect(requestModule.requestInterceptors).toBeDefined();
    expect(requestModule.responseInterceptors).toBeDefined();
    expect(typeof requestModule.requestInterceptors.use).toBe('function');
    expect(typeof requestModule.responseInterceptors.use).toBe('function');
  });

  it('request interceptor can modify config before request', async () => {
    requestModule.requestInterceptors.use(function (config) {
      config.header['X-Custom'] = 'injected';
      return config;
    });

    await requestModule.request({ url: '/api/test' });

    expect(wx.request).toHaveBeenCalledWith(
      expect.objectContaining({
        header: expect.objectContaining({ 'X-Custom': 'injected' })
      })
    );
  });

  it('response interceptor can transform response data', async () => {
    requestModule.responseInterceptors.use(function (data) {
      return { ...data, extra: 'added' };
    });

    const result = await requestModule.request({ url: '/api/test' });
    expect(result.extra).toBe('added');
  });

  it('multiple request interceptors run in order', async () => {
    requestModule.requestInterceptors.use(function (config) {
      config.header['X-First'] = '1';
      return config;
    });
    requestModule.requestInterceptors.use(function (config) {
      config.header['X-Second'] = '2';
      return config;
    });

    await requestModule.request({ url: '/api/test' });

    expect(wx.request).toHaveBeenCalledWith(
      expect.objectContaining({
        header: expect.objectContaining({ 'X-First': '1', 'X-Second': '2' })
      })
    );
  });

  it('eject removes an interceptor', async () => {
    const id = requestModule.requestInterceptors.use(function (config) {
      config.header['X-Remove'] = 'yes';
      return config;
    });

    requestModule.requestInterceptors.eject(id);

    await requestModule.request({ url: '/api/test' });

    expect(wx.request).toHaveBeenCalledWith(
      expect.objectContaining({
        header: expect.not.objectContaining({ 'X-Remove': 'yes' })
      })
    );
  });
});
