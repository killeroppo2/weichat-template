describe('store/index', () => {
  let store;

  beforeEach(() => {
    jest.resetModules();
    store = require('../../miniprogram/store/index');
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('getState', () => {
    it('returns initial state with userSession null and appReady false', () => {
      const state = store.getState();
      expect(state.userSession).toBeNull();
      expect(state.appReady).toBe(false);
    });

    it('returns a copy - mutations do not affect internal state', () => {
      const state = store.getState();
      state.appReady = true;
      state.userSession = { openid: 'mutated' };

      const freshState = store.getState();
      expect(freshState.appReady).toBe(false);
      expect(freshState.userSession).toBeNull();
    });
  });

  describe('setState', () => {
    it('merges patch into state', () => {
      store.setState({ appReady: true });
      expect(store.getState().appReady).toBe(true);
      expect(store.getState().userSession).toBeNull();
    });

    it('handles being called without arguments (defaults to empty object)', () => {
      const state = store.setState();
      expect(state.userSession).toBeNull();
      expect(state.appReady).toBe(false);
    });

    it('notifies listeners on setState', () => {
      const listener = jest.fn();
      store.subscribe(listener);

      store.setState({ appReady: true });
      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({ appReady: true })
      );
    });

    it('returns updated state', () => {
      const result = store.setState({ userSession: { openid: 'test' } });
      expect(result.userSession).toEqual({ openid: 'test' });
    });
  });

  describe('resetState', () => {
    it('resets userSession to null and appReady to false', () => {
      store.setState({ userSession: { openid: 'x' }, appReady: true });
      store.resetState();

      const state = store.getState();
      expect(state.userSession).toBeNull();
      expect(state.appReady).toBe(false);
    });

    it('notifies listeners on resetState', () => {
      const listener = jest.fn();
      store.subscribe(listener);

      store.setState({ appReady: true });
      listener.mockClear();

      store.resetState();
      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({ userSession: null, appReady: false })
      );
    });

    it('routes through middleware chain', () => {
      const patches = [];
      const trackingMiddleware = function (storeApi) {
        return function (next) {
          return function (patch) {
            patches.push(patch);
            return next(patch);
          };
        };
      };
      store.use(trackingMiddleware);
      store.setState({ appReady: true });
      store.resetState();
      expect(patches).toEqual([
        { appReady: true },
        { userSession: null, appReady: false }
      ]);
    });
  });

  describe('subscribe', () => {
    it('listener is called on setState', () => {
      const listener = jest.fn();
      store.subscribe(listener);
      store.setState({ appReady: true });
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('listener is called on resetState', () => {
      const listener = jest.fn();
      store.subscribe(listener);
      store.resetState();
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('unsubscribe function stops notifications', () => {
      const listener = jest.fn();
      const unsubscribe = store.subscribe(listener);

      store.setState({ appReady: true });
      expect(listener).toHaveBeenCalledTimes(1);

      unsubscribe();
      store.setState({ appReady: false });
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('multiple subscribers all receive updates', () => {
      const listener1 = jest.fn();
      const listener2 = jest.fn();
      store.subscribe(listener1);
      store.subscribe(listener2);

      store.setState({ appReady: true });
      expect(listener1).toHaveBeenCalledTimes(1);
      expect(listener2).toHaveBeenCalledTimes(1);
    });

    it('when a subscriber throws, subsequent subscribers are NOT notified (no fault isolation)', () => {
      // Documents current behavior: the store uses listeners.forEach without
      // try/catch, so a throwing subscriber breaks notification for all
      // subsequent subscribers in that cycle. This test serves as a regression
      // test if fault isolation is ever added.
      const listener1 = jest.fn();
      const throwingListener = jest.fn().mockImplementation(() => {
        throw new Error('subscriber error');
      });
      const listener3 = jest.fn();

      store.subscribe(listener1);
      store.subscribe(throwingListener);
      store.subscribe(listener3);

      expect(() => {
        store.setState({ appReady: true });
      }).toThrow('subscriber error');

      expect(listener1).toHaveBeenCalledTimes(1);
      expect(throwingListener).toHaveBeenCalledTimes(1);
      expect(listener3).not.toHaveBeenCalled();
    });
  });
});
