describe('components/app-tabs', () => {
  let config;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-tabs/index');
    config = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define tabs as Array with empty default', () => {
      expect(config.properties.tabs.type).toBe(Array);
      expect(config.properties.tabs.value).toEqual([]);
    });

    it('should define activeIndex as Number with 0 default', () => {
      expect(config.properties.activeIndex.type).toBe(Number);
      expect(config.properties.activeIndex.value).toBe(0);
    });

    it('should define lazy as Boolean with false default', () => {
      expect(config.properties.lazy.type).toBe(Boolean);
      expect(config.properties.lazy.value).toBe(false);
    });
  });

  describe('data', () => {
    it('should initialize renderedTabs as empty array', () => {
      expect(config.data.renderedTabs).toEqual([]);
    });
  });

  describe('methods', () => {
    it('switchTab should update activeIndex and trigger change event', () => {
      const ctx = {
        data: { ...config.data, lazy: false },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); }),
        triggerEvent: jest.fn()
      };
      const event = { currentTarget: { dataset: { index: '2' } } };

      config.methods.switchTab.call(ctx, event);

      expect(ctx.setData).toHaveBeenCalledWith({ activeIndex: 2 });
      expect(ctx.triggerEvent).toHaveBeenCalledWith('change', { index: 2 });
    });

    it('switchTab with lazy mode should track rendered tabs', () => {
      const ctx = {
        data: { ...config.data, lazy: true, renderedTabs: [] },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); }),
        triggerEvent: jest.fn()
      };
      const event = { currentTarget: { dataset: { index: '1' } } };

      config.methods.switchTab.call(ctx, event);

      expect(ctx.setData).toHaveBeenCalledWith({ renderedTabs: [1] });
      expect(ctx.triggerEvent).toHaveBeenCalledWith('change', { index: 1 });
    });

    it('switchTab with lazy mode should not duplicate already rendered tabs', () => {
      const ctx = {
        data: { ...config.data, lazy: true, renderedTabs: [1] },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); }),
        triggerEvent: jest.fn()
      };
      const event = { currentTarget: { dataset: { index: '1' } } };

      config.methods.switchTab.call(ctx, event);

      // setData called for activeIndex, but not for renderedTabs since 1 is already there
      expect(ctx.setData).toHaveBeenCalledWith({ activeIndex: 1 });
      expect(ctx.triggerEvent).toHaveBeenCalledWith('change', { index: 1 });
      // renderedTabs should not have been updated with duplicate
      const renderedTabsCalls = ctx.setData.mock.calls.filter(
        call => call[0].renderedTabs
      );
      expect(renderedTabsCalls).toHaveLength(0);
    });
  });
});
