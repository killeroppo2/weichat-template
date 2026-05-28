describe('store/middleware', () => {
  const { applyMiddleware, loggerMiddleware, persistenceMiddleware } = require('../../miniprogram/store/middleware');

  describe('applyMiddleware', () => {
    it('returns a function that accepts a store', () => {
      const enhancer = applyMiddleware();
      expect(typeof enhancer).toBe('function');
    });

    it('composes middleware in correct order', () => {
      const order = [];

      const mw1 = function (store) {
        return function (next) {
          return function (patch) {
            order.push('mw1-before');
            var result = next(patch);
            order.push('mw1-after');
            return result;
          };
        };
      };

      const mw2 = function (store) {
        return function (next) {
          return function (patch) {
            order.push('mw2-before');
            var result = next(patch);
            order.push('mw2-after');
            return result;
          };
        };
      };

      const store = {
        getState: jest.fn().mockReturnValue({}),
        setState: jest.fn().mockReturnValue({})
      };

      const dispatch = applyMiddleware(mw1, mw2)(store);
      dispatch({ key: 'value' });

      expect(order).toEqual(['mw1-before', 'mw2-before', 'mw2-after', 'mw1-after']);
    });

    it('calls original setState', () => {
      const store = {
        getState: jest.fn().mockReturnValue({}),
        setState: jest.fn().mockReturnValue({})
      };

      const noopMw = function (s) {
        return function (next) {
          return function (patch) {
            return next(patch);
          };
        };
      };

      const dispatch = applyMiddleware(noopMw)(store);
      dispatch({ foo: 'bar' });

      expect(store.setState).toHaveBeenCalledWith({ foo: 'bar' });
    });
  });

  describe('loggerMiddleware', () => {
    it('logs prev state, patch, and next state', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      const store = {
        getState: jest.fn()
          .mockReturnValueOnce({ count: 0 })
          .mockReturnValueOnce({ count: 1 }),
        setState: jest.fn().mockReturnValue({ count: 1 })
      };

      const next = store.setState;
      const dispatch = loggerMiddleware(store)(next);
      dispatch({ count: 1 });

      expect(consoleSpy).toHaveBeenCalledWith(
        '[store] prev:', { count: 0 },
        'patch:', { count: 1 },
        'next:', { count: 1 }
      );

      consoleSpy.mockRestore();
    });

    it('calls next with the patch', () => {
      jest.spyOn(console, 'log').mockImplementation(() => {});

      const store = {
        getState: jest.fn().mockReturnValue({}),
        setState: jest.fn().mockReturnValue({})
      };

      const next = store.setState;
      const dispatch = loggerMiddleware(store)(next);
      dispatch({ x: 1 });

      expect(store.setState).toHaveBeenCalledWith({ x: 1 });

      console.log.mockRestore();
    });
  });

  describe('persistenceMiddleware', () => {
    beforeEach(() => {
      wx.setStorageSync.mockClear();
    });

    it('saves specified keys to wx storage after setState', () => {
      const store = {
        getState: jest.fn().mockReturnValue({ userSession: { openid: 'abc' }, appReady: true }),
        setState: jest.fn().mockReturnValue({ userSession: { openid: 'abc' }, appReady: true })
      };

      const next = store.setState;
      const dispatch = persistenceMiddleware(['userSession'])(store)(next);
      dispatch({ userSession: { openid: 'abc' } });

      expect(wx.setStorageSync).toHaveBeenCalledWith('store_userSession', { openid: 'abc' });
    });

    it('does not save keys not in the keys list', () => {
      const store = {
        getState: jest.fn().mockReturnValue({ userSession: null, appReady: true }),
        setState: jest.fn().mockReturnValue({ userSession: null, appReady: true })
      };

      const next = store.setState;
      const dispatch = persistenceMiddleware(['userSession'])(store)(next);
      dispatch({ appReady: true });

      expect(wx.setStorageSync).toHaveBeenCalledWith('store_userSession', null);
      expect(wx.setStorageSync).not.toHaveBeenCalledWith('store_appReady', expect.anything());
    });

    it('saves multiple keys', () => {
      const store = {
        getState: jest.fn().mockReturnValue({ userSession: { openid: 'x' }, appReady: true }),
        setState: jest.fn().mockReturnValue({ userSession: { openid: 'x' }, appReady: true })
      };

      const next = store.setState;
      const dispatch = persistenceMiddleware(['userSession', 'appReady'])(store)(next);
      dispatch({});

      expect(wx.setStorageSync).toHaveBeenCalledWith('store_userSession', { openid: 'x' });
      expect(wx.setStorageSync).toHaveBeenCalledWith('store_appReady', true);
    });

    it('calls next and returns its result', () => {
      const store = {
        getState: jest.fn().mockReturnValue({}),
        setState: jest.fn().mockReturnValue({ result: true })
      };

      const next = store.setState;
      const dispatch = persistenceMiddleware([])(store)(next);
      const result = dispatch({});

      expect(result).toEqual({ result: true });
    });
  });
});
