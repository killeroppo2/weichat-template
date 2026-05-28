describe('components/app-action-sheet', () => {
  let config;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-action-sheet/index');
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

    it('should define actions as Array with empty default', () => {
      expect(config.properties.actions.type).toBe(Array);
      expect(config.properties.actions.value).toEqual([]);
    });

    it('should define cancelText as String with Cancel default', () => {
      expect(config.properties.cancelText.type).toBe(String);
      expect(config.properties.cancelText.value).toBe('Cancel');
    });
  });

  describe('methods', () => {
    it('onSelect should trigger select event with index and action', () => {
      const actions = [
        { text: 'Share' },
        { text: 'Delete' },
        { text: 'Edit' }
      ];
      const ctx = {
        data: { actions: actions },
        triggerEvent: jest.fn()
      };
      const event = { currentTarget: { dataset: { index: '1' } } };

      config.methods.onSelect.call(ctx, event);

      expect(ctx.triggerEvent).toHaveBeenCalledWith('select', {
        index: 1,
        action: { text: 'Delete' }
      });
    });

    it('onSelect should handle first action', () => {
      const actions = [{ text: 'First' }, { text: 'Second' }];
      const ctx = {
        data: { actions: actions },
        triggerEvent: jest.fn()
      };
      const event = { currentTarget: { dataset: { index: '0' } } };

      config.methods.onSelect.call(ctx, event);

      expect(ctx.triggerEvent).toHaveBeenCalledWith('select', {
        index: 0,
        action: { text: 'First' }
      });
    });

    it('onCancel should trigger cancel event', () => {
      const ctx = {
        triggerEvent: jest.fn()
      };

      config.methods.onCancel.call(ctx);

      expect(ctx.triggerEvent).toHaveBeenCalledWith('cancel');
    });
  });
});
