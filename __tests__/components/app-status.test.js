// This component is purely declarative (no methods, no event handlers).
// These tests intentionally verify only the property schema, which documents
// the component's public API contract. There is no behavioral logic to test.
describe('components/app-status', () => {
  let appStatus;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-status/index');
    appStatus = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define loading property as Boolean with default false', () => {
      expect(appStatus.properties.loading.type).toBe(Boolean);
      expect(appStatus.properties.loading.value).toBe(false);
    });

    it('should define errorMessage property as String with empty default', () => {
      expect(appStatus.properties.errorMessage.type).toBe(String);
      expect(appStatus.properties.errorMessage.value).toBe('');
    });

    it('should define emptyMessage property as String with empty default', () => {
      expect(appStatus.properties.emptyMessage.type).toBe(String);
      expect(appStatus.properties.emptyMessage.value).toBe('');
    });

    it('should define loadingText property as String with default "加载中..."', () => {
      expect(appStatus.properties.loadingText.type).toBe(String);
      expect(appStatus.properties.loadingText.value).toBe('加载中...');
    });
  });
});
