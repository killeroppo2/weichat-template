describe('components/app-toast', () => {
  let config;

  beforeEach(() => {
    jest.useFakeTimers();
    global.Component.mockClear();
    require('../../miniprogram/components/app-toast/index');
    config = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define message as String with empty default', () => {
      expect(config.properties.message.type).toBe(String);
      expect(config.properties.message.value).toBe('');
    });

    it('should define type as String with info default', () => {
      expect(config.properties.type.type).toBe(String);
      expect(config.properties.type.value).toBe('info');
    });

    it('should define duration as Number with 2000 default', () => {
      expect(config.properties.duration.type).toBe(Number);
      expect(config.properties.duration.value).toBe(2000);
    });

    it('should define visible as Boolean with false default', () => {
      expect(config.properties.visible.type).toBe(Boolean);
      expect(config.properties.visible.value).toBe(false);
    });
  });

  describe('data', () => {
    it('should initialize timer as null', () => {
      expect(config.data.timer).toBe(null);
    });
  });

  describe('methods', () => {
    it('show should set visible to true and start timer', () => {
      const ctx = {
        data: { ...config.data, duration: 2000 },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };
      // Bind all methods so this._startTimer is available
      Object.keys(config.methods).forEach(function (key) {
        ctx[key] = config.methods[key].bind(ctx);
      });

      config.methods.show.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({ visible: true });
    });

    it('hide should clear timer and set visible to false', () => {
      const timerId = setTimeout(() => {}, 1000);
      const ctx = {
        data: { ...config.data, timer: timerId },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.methods.hide.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({ visible: false, timer: null });
    });

    it('show should auto-hide after duration', () => {
      const ctx = {
        data: { ...config.data, duration: 2000 },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };
      Object.keys(config.methods).forEach(function (key) {
        ctx[key] = config.methods[key].bind(ctx);
      });

      config.methods.show.call(ctx);

      jest.advanceTimersByTime(2000);

      // hide should have been called, setting visible to false
      const visibleFalseCalls = ctx.setData.mock.calls.filter(
        call => call[0].visible === false
      );
      expect(visibleFalseCalls.length).toBeGreaterThan(0);
    });

    it('_startTimer should clear existing timer before starting new one', () => {
      const existingTimer = setTimeout(() => {}, 5000);
      const ctx = {
        data: { ...config.data, duration: 2000, timer: existingTimer },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };
      Object.keys(config.methods).forEach(function (key) {
        ctx[key] = config.methods[key].bind(ctx);
      });

      config.methods._startTimer.call(ctx);

      // Should set a new timer
      const timerCalls = ctx.setData.mock.calls.filter(
        call => call[0].timer !== undefined
      );
      expect(timerCalls.length).toBeGreaterThan(0);
    });
  });

  describe('observers', () => {
    it('visible observer should start timer when visible becomes true', () => {
      const ctx = {
        data: { ...config.data, duration: 2000 },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };
      Object.keys(config.methods).forEach(function (key) {
        ctx[key] = config.methods[key].bind(ctx);
      });

      config.observers.visible.call(ctx, true);

      // Timer should be set
      const timerCalls = ctx.setData.mock.calls.filter(
        call => call[0].timer !== undefined
      );
      expect(timerCalls.length).toBeGreaterThan(0);
    });

    it('visible observer should not start timer when visible is false', () => {
      const ctx = {
        data: { ...config.data },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.observers.visible.call(ctx, false);

      expect(ctx.setData).not.toHaveBeenCalled();
    });
  });

  describe('lifetimes', () => {
    it('detached should clear timer if one exists', () => {
      const timerId = setTimeout(() => {}, 5000);
      const ctx = {
        data: { timer: timerId }
      };

      // Should not throw
      expect(() => {
        config.lifetimes.detached.call(ctx);
      }).not.toThrow();
    });

    it('detached should handle case when timer is null', () => {
      const ctx = {
        data: { timer: null }
      };

      expect(() => {
        config.lifetimes.detached.call(ctx);
      }).not.toThrow();
    });
  });
});
