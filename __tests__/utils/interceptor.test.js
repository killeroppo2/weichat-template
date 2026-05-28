const { createInterceptorManager } = require('../../miniprogram/utils/interceptor');

describe('utils/interceptor', () => {
  describe('createInterceptorManager', () => {
    it('returns an object with use, eject, and forEach', () => {
      const manager = createInterceptorManager();
      expect(typeof manager.use).toBe('function');
      expect(typeof manager.eject).toBe('function');
      expect(typeof manager.forEach).toBe('function');
    });

    describe('use', () => {
      it('returns a numeric id', () => {
        const manager = createInterceptorManager();
        const id = manager.use(function () {}, function () {});
        expect(typeof id).toBe('number');
      });

      it('returns incrementing ids', () => {
        const manager = createInterceptorManager();
        const id1 = manager.use(function () {});
        const id2 = manager.use(function () {});
        expect(id2).toBeGreaterThan(id1);
      });
    });

    describe('forEach', () => {
      it('iterates over registered handlers', () => {
        const manager = createInterceptorManager();
        const fulfilled1 = jest.fn();
        const fulfilled2 = jest.fn();

        manager.use(fulfilled1);
        manager.use(fulfilled2);

        const handlers = [];
        manager.forEach(function (h) { handlers.push(h); });

        expect(handlers.length).toBe(2);
        expect(handlers[0].fulfilled).toBe(fulfilled1);
        expect(handlers[1].fulfilled).toBe(fulfilled2);
      });

      it('includes rejected handler', () => {
        const manager = createInterceptorManager();
        const fulfilled = jest.fn();
        const rejected = jest.fn();

        manager.use(fulfilled, rejected);

        const handlers = [];
        manager.forEach(function (h) { handlers.push(h); });

        expect(handlers[0].rejected).toBe(rejected);
      });
    });

    describe('eject', () => {
      it('removes handler by id', () => {
        const manager = createInterceptorManager();
        const id = manager.use(jest.fn());

        manager.eject(id);

        const handlers = [];
        manager.forEach(function (h) { handlers.push(h); });
        expect(handlers.length).toBe(0);
      });

      it('does nothing when id does not exist', () => {
        const manager = createInterceptorManager();
        manager.use(jest.fn());

        manager.eject(999);

        const handlers = [];
        manager.forEach(function (h) { handlers.push(h); });
        expect(handlers.length).toBe(1);
      });

      it('only removes the specified handler', () => {
        const manager = createInterceptorManager();
        const fn1 = jest.fn();
        const fn2 = jest.fn();
        manager.use(fn1);
        const id2 = manager.use(fn2);

        manager.eject(id2);

        const handlers = [];
        manager.forEach(function (h) { handlers.push(h); });
        expect(handlers.length).toBe(1);
        expect(handlers[0].fulfilled).toBe(fn1);
      });
    });
  });
});
