describe('components/app-search', () => {
  let appSearch;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-search/index');
    appSearch = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define value property as String with empty default', () => {
      expect(appSearch.properties.value.type).toBe(String);
      expect(appSearch.properties.value.value).toBe('');
    });

    it('should define placeholder property with default "请输入关键词"', () => {
      expect(appSearch.properties.placeholder.type).toBe(String);
      expect(appSearch.properties.placeholder.value).toBe('请输入关键词');
    });
  });

  describe('methods', () => {
    let context;

    beforeEach(() => {
      context = {
        triggerEvent: jest.fn()
      };
    });

    it('handleInput should trigger "change" event with input value', () => {
      const event = { detail: { value: 'test input' } };

      appSearch.methods.handleInput.call(context, event);

      expect(context.triggerEvent).toHaveBeenCalledWith('change', {
        value: 'test input'
      });
    });

    it('handleConfirm should trigger "search" event with value', () => {
      const event = { detail: { value: 'search term' } };

      appSearch.methods.handleConfirm.call(context, event);

      expect(context.triggerEvent).toHaveBeenCalledWith('search', {
        value: 'search term'
      });
    });

    it('handleClear should trigger "clear" event', () => {
      appSearch.methods.handleClear.call(context);

      expect(context.triggerEvent).toHaveBeenCalledWith('clear');
    });
  });
});
