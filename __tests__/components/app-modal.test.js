describe('components/app-modal', () => {
  let config;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-modal/index');
    config = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define visible as Boolean with false default', () => {
      expect(config.properties.visible.type).toBe(Boolean);
      expect(config.properties.visible.value).toBe(false);
    });

    it('should define title as String with empty default', () => {
      expect(config.properties.title.type).toBe(String);
      expect(config.properties.title.value).toBe('');
    });

    it('should define showClose as Boolean with true default', () => {
      expect(config.properties.showClose.type).toBe(Boolean);
      expect(config.properties.showClose.value).toBe(true);
    });

    it('should define maskClosable as Boolean with true default', () => {
      expect(config.properties.maskClosable.type).toBe(Boolean);
      expect(config.properties.maskClosable.value).toBe(true);
    });
  });

  describe('methods', () => {
    it('onClose should trigger close event', () => {
      const ctx = {
        triggerEvent: jest.fn()
      };

      config.methods.onClose.call(ctx);

      expect(ctx.triggerEvent).toHaveBeenCalledWith('close');
    });

    it('onConfirm should trigger confirm event', () => {
      const ctx = {
        triggerEvent: jest.fn()
      };

      config.methods.onConfirm.call(ctx);

      expect(ctx.triggerEvent).toHaveBeenCalledWith('confirm');
    });

    it('onMaskTap should trigger close event when maskClosable is true', () => {
      const ctx = {
        data: { maskClosable: true },
        triggerEvent: jest.fn()
      };

      config.methods.onMaskTap.call(ctx);

      expect(ctx.triggerEvent).toHaveBeenCalledWith('close');
    });

    it('onMaskTap should not trigger close event when maskClosable is false', () => {
      const ctx = {
        data: { maskClosable: false },
        triggerEvent: jest.fn()
      };

      config.methods.onMaskTap.call(ctx);

      expect(ctx.triggerEvent).not.toHaveBeenCalled();
    });
  });
});
