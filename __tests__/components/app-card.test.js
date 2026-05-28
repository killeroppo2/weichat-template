// This component is purely declarative (no methods, no event handlers).
// These tests intentionally verify only the property schema, which documents
// the component's public API contract. There is no behavioral logic to test.
describe('components/app-card', () => {
  let appCard;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-card/index');
    appCard = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define title property as String with empty default', () => {
      expect(appCard.properties.title.type).toBe(String);
      expect(appCard.properties.title.value).toBe('');
    });

    it('should define desc property as String with empty default', () => {
      expect(appCard.properties.desc.type).toBe(String);
      expect(appCard.properties.desc.value).toBe('');
    });

    it('should define extra property as String with empty default', () => {
      expect(appCard.properties.extra.type).toBe(String);
      expect(appCard.properties.extra.value).toBe('');
    });
  });
});
