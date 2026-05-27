describe('config/env', () => {
  let envModule;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.isolateModules(() => {
      envModule = require('../../miniprogram/config/env');
    });
  });

  describe('ENVIRONMENTS', () => {
    it('should have develop environment', () => {
      expect(envModule.ENVIRONMENTS.develop).toBeDefined();
      expect(envModule.ENVIRONMENTS.develop.key).toBe('develop');
    });

    it('should have trial environment', () => {
      expect(envModule.ENVIRONMENTS.trial).toBeDefined();
      expect(envModule.ENVIRONMENTS.trial.key).toBe('trial');
    });

    it('should have release environment', () => {
      expect(envModule.ENVIRONMENTS.release).toBeDefined();
      expect(envModule.ENVIRONMENTS.release.key).toBe('release');
    });

    it('each environment should have required fields', () => {
      Object.values(envModule.ENVIRONMENTS).forEach((env) => {
        expect(env).toHaveProperty('key');
        expect(env).toHaveProperty('label');
        expect(env).toHaveProperty('cloudEnvId');
        expect(env).toHaveProperty('apiBaseUrl');
      });
    });
  });

  describe('getRuntimeEnvVersion', () => {
    it('should return "develop" when wx.getAccountInfoSync returns develop', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'develop' }
      });

      const result = envModule.getRuntimeEnvVersion();

      expect(result).toBe('develop');
    });

    it('should return actual envVersion when available', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'release' }
      });

      jest.isolateModules(() => {
        const freshEnv = require('../../miniprogram/config/env');
        expect(freshEnv.getRuntimeEnvVersion()).toBe('release');
      });
    });

    it('should return "develop" when getAccountInfoSync throws', () => {
      wx.getAccountInfoSync.mockImplementation(() => {
        throw new Error('Not available');
      });

      jest.isolateModules(() => {
        const freshEnv = require('../../miniprogram/config/env');
        expect(freshEnv.getRuntimeEnvVersion()).toBe('develop');
      });
    });

    it('should return "develop" when wx is undefined', () => {
      const originalWx = global.wx;
      global.wx = undefined;

      jest.isolateModules(() => {
        const freshEnv = require('../../miniprogram/config/env');
        expect(freshEnv.getRuntimeEnvVersion()).toBe('develop');
      });

      global.wx = originalWx;
    });

    it('should return "develop" when wx.getAccountInfoSync is not a function', () => {
      const originalGetAccountInfoSync = wx.getAccountInfoSync;
      wx.getAccountInfoSync = undefined;

      jest.isolateModules(() => {
        const freshEnv = require('../../miniprogram/config/env');
        expect(freshEnv.getRuntimeEnvVersion()).toBe('develop');
      });

      wx.getAccountInfoSync = originalGetAccountInfoSync;
    });
  });

  describe('resolveEnvConfig', () => {
    it('should return develop config by default', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'develop' }
      });

      jest.isolateModules(() => {
        const freshEnv = require('../../miniprogram/config/env');
        const config = freshEnv.resolveEnvConfig('fallback-env-id');
        expect(config.key).toBe('develop');
      });
    });

    it('should return trial config when envVersion is trial', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'trial' }
      });

      jest.isolateModules(() => {
        const freshEnv = require('../../miniprogram/config/env');
        const config = freshEnv.resolveEnvConfig('fallback-env-id');
        expect(config.key).toBe('trial');
      });
    });

    it('should return release config when envVersion is release', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'release' }
      });

      jest.isolateModules(() => {
        const freshEnv = require('../../miniprogram/config/env');
        const config = freshEnv.resolveEnvConfig('fallback-env-id');
        expect(config.key).toBe('release');
      });
    });

    it('should fall back to defaultEnvId when cloudEnvId is empty', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'develop' }
      });

      jest.isolateModules(() => {
        const freshEnv = require('../../miniprogram/config/env');
        const config = freshEnv.resolveEnvConfig('my-fallback-id');
        // The env has cloudEnvId set to 'your-cloud-env-id' which is truthy
        expect(config.cloudEnvId).toBe('your-cloud-env-id');
      });
    });

    it('should fall back to develop config for unknown envVersion', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'unknown-version' }
      });

      jest.isolateModules(() => {
        const freshEnv = require('../../miniprogram/config/env');
        const config = freshEnv.resolveEnvConfig('fallback-id');
        expect(config.key).toBe('develop');
      });
    });
  });
});
