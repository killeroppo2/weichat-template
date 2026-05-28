describe('components/app-skeleton', () => {
  let config;

  beforeEach(() => {
    global.Component.mockClear();
    require('../../miniprogram/components/app-skeleton/index');
    config = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define rows as Number with 3 default', () => {
      expect(config.properties.rows.type).toBe(Number);
      expect(config.properties.rows.value).toBe(3);
    });

    it('should define avatar as Boolean with false default', () => {
      expect(config.properties.avatar.type).toBe(Boolean);
      expect(config.properties.avatar.value).toBe(false);
    });

    it('should define animated as Boolean with true default', () => {
      expect(config.properties.animated.type).toBe(Boolean);
      expect(config.properties.animated.value).toBe(true);
    });
  });

  describe('data', () => {
    it('should initialize rowArray as empty array', () => {
      expect(config.data.rowArray).toEqual([]);
    });
  });

  describe('observers', () => {
    it('rows observer should update rowArray based on rows count', () => {
      const ctx = {
        data: { rowArray: [] },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.observers.rows.call(ctx, 3);

      expect(ctx.setData).toHaveBeenCalledWith({ rowArray: [0, 1, 2] });
    });

    it('rows observer should create correct array for different counts', () => {
      const ctx = {
        data: { rowArray: [] },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.observers.rows.call(ctx, 5);

      expect(ctx.setData).toHaveBeenCalledWith({ rowArray: [0, 1, 2, 3, 4] });
    });

    it('rows observer should handle 0 rows', () => {
      const ctx = {
        data: { rowArray: [] },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.observers.rows.call(ctx, 0);

      expect(ctx.setData).toHaveBeenCalledWith({ rowArray: [] });
    });
  });

  describe('lifetimes', () => {
    it('attached should initialize rowArray based on current rows value', () => {
      const ctx = {
        data: { rows: 3, rowArray: [] },
        setData: jest.fn(function (patch) { Object.assign(ctx.data, patch); })
      };

      config.lifetimes.attached.call(ctx);

      expect(ctx.setData).toHaveBeenCalledWith({ rowArray: [0, 1, 2] });
    });
  });
});
