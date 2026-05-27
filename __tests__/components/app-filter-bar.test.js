describe('components/app-filter-bar', () => {
  let appFilterBar;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-filter-bar/index');
    appFilterBar = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define options property as Array with empty default', () => {
      expect(appFilterBar.properties.options.type).toBe(Array);
      expect(appFilterBar.properties.options.value).toEqual([]);
    });

    it('should define value property as String with empty default', () => {
      expect(appFilterBar.properties.value.type).toBe(String);
      expect(appFilterBar.properties.value.value).toBe('');
    });
  });

  describe('methods', () => {
    it('handleSelect should trigger "change" event with value from dataset', () => {
      const context = {
        triggerEvent: jest.fn()
      };
      const event = {
        currentTarget: {
          dataset: {
            value: 'selected-option'
          }
        }
      };

      appFilterBar.methods.handleSelect.call(context, event);

      expect(context.triggerEvent).toHaveBeenCalledWith('change', {
        value: 'selected-option'
      });
    });
  });
});
