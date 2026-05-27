describe('config/index', () => {
  let config;

  beforeEach(() => {
    jest.isolateModules(() => {
      config = require('../../miniprogram/config/index');
    });
  });

  describe('getRuntimeConfig', () => {
    it('should be a function', () => {
      expect(typeof config.getRuntimeConfig).toBe('function');
    });

    it('should return object with appName', () => {
      const runtimeConfig = config.getRuntimeConfig();
      expect(runtimeConfig.appName).toBeDefined();
      expect(typeof runtimeConfig.appName).toBe('string');
    });

    it('should return object with env', () => {
      const runtimeConfig = config.getRuntimeConfig();
      expect(runtimeConfig.env).toBeDefined();
      expect(runtimeConfig.env.key).toBeDefined();
    });

    it('should return object with cloud config', () => {
      const runtimeConfig = config.getRuntimeConfig();
      expect(runtimeConfig.cloud).toBeDefined();
      expect(runtimeConfig.cloud.envId).toBeDefined();
      expect(runtimeConfig.cloud.traceUser).toBe(true);
      expect(runtimeConfig.cloud.defaultFunctionName).toBe('getOpenId');
    });

    it('should return object with api config', () => {
      const runtimeConfig = config.getRuntimeConfig();
      expect(runtimeConfig.api).toBeDefined();
      expect(runtimeConfig.api).toHaveProperty('baseUrl');
      expect(runtimeConfig.api.timeout).toBe(15000);
    });

    it('should return features with orderDataSource as mock', () => {
      const runtimeConfig = config.getRuntimeConfig();
      expect(runtimeConfig.features.orderDataSource).toBe('mock');
    });

    it('should return features with uploadProvider as mock', () => {
      const runtimeConfig = config.getRuntimeConfig();
      expect(runtimeConfig.features.uploadProvider).toBe('mock');
    });
  });

  describe('module exports', () => {
    it('should export ENVIRONMENTS', () => {
      expect(config.ENVIRONMENTS).toBeDefined();
      expect(config.ENVIRONMENTS.develop).toBeDefined();
    });

    it('should export spread of getRuntimeConfig fields', () => {
      expect(config.appName).toBeDefined();
      expect(config.cloud).toBeDefined();
      expect(config.api).toBeDefined();
      expect(config.features).toBeDefined();
      expect(config.env).toBeDefined();
    });

    it('should export DEFAULT_ENV_ID', () => {
      expect(config.DEFAULT_ENV_ID).toBeDefined();
      expect(typeof config.DEFAULT_ENV_ID).toBe('string');
    });
  });
});
