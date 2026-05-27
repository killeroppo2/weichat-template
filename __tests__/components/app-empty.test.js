describe('components/app-empty', () => {
  let appEmpty;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-empty/index');
    appEmpty = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define title property with default "暂无数据"', () => {
      expect(appEmpty.properties.title.type).toBe(String);
      expect(appEmpty.properties.title.value).toBe('暂无数据');
    });

    it('should define desc property with default "可以调整筛选条件或稍后再试"', () => {
      expect(appEmpty.properties.desc.type).toBe(String);
      expect(appEmpty.properties.desc.value).toBe('可以调整筛选条件或稍后再试');
    });

    it('should define actionText property with empty default', () => {
      expect(appEmpty.properties.actionText.type).toBe(String);
      expect(appEmpty.properties.actionText.value).toBe('');
    });
  });

  describe('methods', () => {
    it('handleAction should trigger "action" event', () => {
      const context = {
        triggerEvent: jest.fn()
      };

      appEmpty.methods.handleAction.call(context);

      expect(context.triggerEvent).toHaveBeenCalledWith('action');
    });
  });
});
