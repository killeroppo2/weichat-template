describe('components/app-smart-image', () => {
  let config;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-smart-image/index');
    config = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define src as String with empty default', () => {
      expect(config.properties.src.type).toBe(String);
      expect(config.properties.src.value).toBe('');
    });

    it('should define fallback as String with empty default', () => {
      expect(config.properties.fallback.type).toBe(String);
      expect(config.properties.fallback.value).toBe('');
    });

    it('should define placeholder as String with empty default', () => {
      expect(config.properties.placeholder.type).toBe(String);
      expect(config.properties.placeholder.value).toBe('');
    });

    it('should define lazy as Boolean with true default', () => {
      expect(config.properties.lazy.type).toBe(Boolean);
      expect(config.properties.lazy.value).toBe(true);
    });

    it('should define quality as Number with 80 default', () => {
      expect(config.properties.quality.type).toBe(Number);
      expect(config.properties.quality.value).toBe(80);
    });

    it('should define mode as String with aspectFill default', () => {
      expect(config.properties.mode.type).toBe(String);
      expect(config.properties.mode.value).toBe('aspectFill');
    });
  });

  describe('data', () => {
    it('should initialize currentSrc as empty string', () => {
      expect(config.data.currentSrc).toBe('');
    });

    it('should initialize loaded as false', () => {
      expect(config.data.loaded).toBe(false);
    });

    it('should initialize errored as false', () => {
      expect(config.data.errored).toBe(false);
    });
  });

  describe('observers', () => {
    it('src observer should reset state and set currentSrc', () => {
      const ctx = {
        data: { ...config.data },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.observers.src.call(ctx, 'https://example.com/image.jpg');

      expect(ctx.setData).toHaveBeenCalledWith({
        currentSrc: 'https://example.com/image.jpg',
        loaded: false,
        errored: false
      });
    });

    it('src observer should handle empty src', () => {
      const ctx = {
        data: { ...config.data, loaded: true },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.observers.src.call(ctx, '');

      expect(ctx.setData).toHaveBeenCalledWith({
        currentSrc: '',
        loaded: false,
        errored: false
      });
    });
  });

  describe('methods', () => {
    it('onLoad should set loaded to true and trigger load event', () => {
      const ctx = {
        data: { ...config.data },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); }),
        triggerEvent: jest.fn()
      };

      config.methods.onLoad.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({ loaded: true });
      expect(ctx.triggerEvent).toHaveBeenCalledWith('load');
    });

    it('onError should set errored to true, switch to fallback, and trigger error event', () => {
      const ctx = {
        data: { ...config.data, fallback: '/images/fallback.png' },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); }),
        triggerEvent: jest.fn()
      };

      config.methods.onError.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({
        errored: true,
        currentSrc: '/images/fallback.png'
      });
      expect(ctx.triggerEvent).toHaveBeenCalledWith('error');
    });

    it('onError should set currentSrc to empty when no fallback', () => {
      const ctx = {
        data: { ...config.data, fallback: '' },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); }),
        triggerEvent: jest.fn()
      };

      config.methods.onError.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({
        errored: true,
        currentSrc: ''
      });
      expect(ctx.triggerEvent).toHaveBeenCalledWith('error');
    });

    it('onError should not fire again if already errored', () => {
      const ctx = {
        data: { ...config.data, errored: true, fallback: '/images/fallback.png' },
        setData: jest.fn(),
        triggerEvent: jest.fn()
      };

      config.methods.onError.call(ctx);

      expect(ctx.setData).not.toHaveBeenCalled();
      expect(ctx.triggerEvent).not.toHaveBeenCalled();
    });
  });
});
