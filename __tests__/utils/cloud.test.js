describe('utils/cloud', () => {
  let config;
  let cloud;

  function setupModules(configOverrides = {}) {
    jest.resetModules();

    const defaultConfig = {
      DEFAULT_ENV_ID: 'your-cloud-env-id',
      cloud: {
        envId: 'my-env-123',
        traceUser: true
      }
    };

    jest.doMock('../../miniprogram/config/index', () => ({
      getRuntimeConfig: jest.fn().mockReturnValue({ ...defaultConfig, ...configOverrides })
    }));

    config = require('../../miniprogram/config/index');
    cloud = require('../../miniprogram/utils/cloud');
  }

  beforeEach(() => {
    jest.clearAllMocks();
    setupModules();
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('getEnvId', () => {
    it('returns envId when configured and different from DEFAULT_ENV_ID', () => {
      expect(cloud.getEnvId()).toBe('my-env-123');
    });

    it('returns empty string when envId matches DEFAULT_ENV_ID', () => {
      setupModules({
        cloud: { envId: 'your-cloud-env-id', traceUser: false }
      });
      expect(cloud.getEnvId()).toBe('');
    });

    it('returns empty string when envId is empty', () => {
      setupModules({
        cloud: { envId: '', traceUser: false }
      });
      expect(cloud.getEnvId()).toBe('');
    });

    it('returns empty string when envId is null', () => {
      setupModules({
        cloud: { envId: null, traceUser: false }
      });
      expect(cloud.getEnvId()).toBe('');
    });
  });

  describe('initCloud', () => {
    it('returns available:false when wx.cloud is undefined', () => {
      const originalCloud = wx.cloud;
      wx.cloud = undefined;
      setupModules();
      const result = cloud.initCloud();
      expect(result.available).toBe(false);
      expect(result.configured).toBe(false);
      wx.cloud = originalCloud;
    });

    it('initializes wx.cloud with env and traceUser on first call', () => {
      const result = cloud.initCloud();
      expect(wx.cloud.init).toHaveBeenCalledWith({
        traceUser: true,
        env: 'my-env-123'
      });
      expect(result.available).toBe(true);
      expect(result.configured).toBe(true);
      expect(result.envId).toBe('my-env-123');
    });

    it('does not call wx.cloud.init on second call (idempotent)', () => {
      cloud.initCloud();
      cloud.initCloud();
      expect(wx.cloud.init).toHaveBeenCalledTimes(1);
    });

    it('initializes without env option when envId is default', () => {
      setupModules({
        cloud: { envId: 'your-cloud-env-id', traceUser: false }
      });
      const result = cloud.initCloud();
      expect(wx.cloud.init).toHaveBeenCalledWith({ traceUser: false });
      expect(result.configured).toBe(false);
      expect(result.message).toBeTruthy();
    });
  });

  describe('callFunction', () => {
    it('rejects when wx.cloud is undefined', async () => {
      const originalCloud = wx.cloud;
      wx.cloud = undefined;
      setupModules();
      await expect(cloud.callFunction('test')).rejects.toThrow('当前环境不支持云开发');
      wx.cloud = originalCloud;
    });

    it('calls wx.cloud.callFunction with name and data', async () => {
      wx.cloud.callFunction.mockResolvedValue({ result: { openid: 'abc' } });
      const result = await cloud.callFunction('getOpenId', { key: 'val' });
      expect(wx.cloud.callFunction).toHaveBeenCalledWith({
        name: 'getOpenId',
        data: { key: 'val' }
      });
      expect(result).toEqual({ result: { openid: 'abc' } });
    });

    it('auto-initializes cloud if not initialized', () => {
      cloud.callFunction('test');
      expect(wx.cloud.init).toHaveBeenCalled();
    });

    it('defaults data to empty object', async () => {
      wx.cloud.callFunction.mockResolvedValue({});
      await cloud.callFunction('myFunc');
      expect(wx.cloud.callFunction).toHaveBeenCalledWith({
        name: 'myFunc',
        data: {}
      });
    });
  });
});
