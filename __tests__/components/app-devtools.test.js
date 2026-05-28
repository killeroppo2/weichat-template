describe('components/app-devtools', () => {
  let config;

  beforeEach(() => {
    global.Component.mockClear();
    jest.resetModules();
    // Default mock returns 'develop' mode
    global.wx.getAccountInfoSync.mockReturnValue({
      miniProgram: { envVersion: 'develop' }
    });
    require('../../miniprogram/components/app-devtools/index');
    config = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('data', () => {
    it('should initialize visible as false', () => {
      expect(config.data.visible).toBe(false);
    });

    it('should initialize storeState as empty object', () => {
      expect(config.data.storeState).toEqual({});
    });

    it('should initialize eventHistory as empty array', () => {
      expect(config.data.eventHistory).toEqual([]);
    });

    it('should initialize requestLog as empty array', () => {
      expect(config.data.requestLog).toEqual([]);
    });
  });

  describe('lifetimes', () => {
    it('attached should create devtools instance and set enabled to true in develop mode', () => {
      const ctx = {
        data: { ...config.data },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.lifetimes.attached.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({ enabled: true });
      expect(ctx._devtoolsInstance).toBeDefined();
      expect(ctx._devtoolsInstance.isActive()).toBe(true);
    });

    it('attached should set enabled to false in non-develop mode', () => {
      global.Component.mockClear();
      jest.resetModules();
      global.wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'release' }
      });
      require('../../miniprogram/components/app-devtools/index');
      const releaseConfig = global.Component.mock.calls[0][0];

      const ctx = {
        data: { ...releaseConfig.data },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      releaseConfig.lifetimes.attached.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({ enabled: false });
    });
  });

  describe('methods', () => {
    it('toggle should flip visible state', () => {
      const ctx = {
        data: { visible: false },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.methods.toggle.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({ visible: true });
    });

    it('toggle should hide when already visible', () => {
      const ctx = {
        data: { visible: true },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.methods.toggle.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({ visible: false });
    });

    it('refresh should update storeState, eventHistory, and requestLog', () => {
      const ctx = {
        data: { ...config.data },
        _devtoolsInstance: null,
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      // First create instance via attached
      config.lifetimes.attached.call(ctx);

      config.methods.refresh.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({
        storeState: expect.any(Object),
        eventHistory: expect.any(Array),
        requestLog: expect.any(Array)
      });
    });
  });
});
