describe('components/app-form-field', () => {
  let config;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-form-field/index');
    config = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define label as String with empty default', () => {
      expect(config.properties.label.type).toBe(String);
      expect(config.properties.label.value).toBe('');
    });

    it('should define required as Boolean with false default', () => {
      expect(config.properties.required.type).toBe(Boolean);
      expect(config.properties.required.value).toBe(false);
    });

    it('should define error as String with empty default', () => {
      expect(config.properties.error.type).toBe(String);
      expect(config.properties.error.value).toBe('');
    });

    it('should define hint as String with empty default', () => {
      expect(config.properties.hint.type).toBe(String);
      expect(config.properties.hint.value).toBe('');
    });
  });

  describe('component registration', () => {
    it('should register as a valid component', () => {
      expect(global.Component).toHaveBeenCalledTimes(1);
      expect(config.properties).toBeDefined();
    });

    it('should not define any methods (declarative only)', () => {
      expect(config.methods).toBeUndefined();
    });
  });
});
