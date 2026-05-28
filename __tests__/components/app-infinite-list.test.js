describe('components/app-infinite-list', () => {
  let config;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-infinite-list/index');
    config = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define loading as Boolean with false default', () => {
      expect(config.properties.loading.type).toBe(Boolean);
      expect(config.properties.loading.value).toBe(false);
    });

    it('should define hasMore as Boolean with true default', () => {
      expect(config.properties.hasMore.type).toBe(Boolean);
      expect(config.properties.hasMore.value).toBe(true);
    });

    it('should define threshold as Number with 100 default', () => {
      expect(config.properties.threshold.type).toBe(Number);
      expect(config.properties.threshold.value).toBe(100);
    });
  });

  describe('methods', () => {
    it('onLoadMore should trigger loadmore event when not loading and hasMore', () => {
      const ctx = {
        data: { loading: false, hasMore: true },
        triggerEvent: jest.fn()
      };

      config.methods.onLoadMore.call(ctx);

      expect(ctx.triggerEvent).toHaveBeenCalledWith('loadmore');
    });

    it('onLoadMore should not trigger loadmore event when loading is true', () => {
      const ctx = {
        data: { loading: true, hasMore: true },
        triggerEvent: jest.fn()
      };

      config.methods.onLoadMore.call(ctx);

      expect(ctx.triggerEvent).not.toHaveBeenCalled();
    });

    it('onLoadMore should not trigger loadmore event when hasMore is false', () => {
      const ctx = {
        data: { loading: false, hasMore: false },
        triggerEvent: jest.fn()
      };

      config.methods.onLoadMore.call(ctx);

      expect(ctx.triggerEvent).not.toHaveBeenCalled();
    });
  });

  describe('lifetimes', () => {
    it('attached should create IntersectionObserver', () => {
      const observerMock = {
        relativeToViewport: jest.fn().mockReturnThis(),
        observe: jest.fn(),
        disconnect: jest.fn()
      };
      const ctx = {
        data: { threshold: 100, loading: false, hasMore: true },
        createIntersectionObserver: jest.fn().mockReturnValue(observerMock),
        triggerEvent: jest.fn()
      };

      config.lifetimes.attached.call(ctx);

      expect(ctx.createIntersectionObserver).toHaveBeenCalled();
      expect(observerMock.relativeToViewport).toHaveBeenCalledWith({ bottom: 100 });
      expect(observerMock.observe).toHaveBeenCalledWith('.load-more-trigger', expect.any(Function));
    });

    it('detached should disconnect observer', () => {
      const observerMock = {
        relativeToViewport: jest.fn().mockReturnThis(),
        observe: jest.fn(),
        disconnect: jest.fn()
      };
      const ctx = {
        _observer: observerMock
      };

      config.lifetimes.detached.call(ctx);

      expect(observerMock.disconnect).toHaveBeenCalled();
    });

    it('detached should handle case when observer does not exist', () => {
      const ctx = {};

      expect(() => {
        config.lifetimes.detached.call(ctx);
      }).not.toThrow();
    });
  });
});
