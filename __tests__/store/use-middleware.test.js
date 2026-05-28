describe('store/index use(middleware)', () => {
  let store;

  beforeEach(() => {
    jest.resetModules();
    store = require('../../miniprogram/store/index');
  });

  afterEach(() => {
    jest.resetModules();
  });

  it('exports use function', () => {
    expect(typeof store.use).toBe('function');
  });

  it('middleware intercepts setState calls', () => {
    const log = [];
    const mw = function (s) {
      return function (next) {
        return function (patch) {
          log.push('before');
          var result = next(patch);
          log.push('after');
          return result;
        };
      };
    };

    store.use(mw);
    store.setState({ appReady: true });

    expect(log).toEqual(['before', 'after']);
    expect(store.getState().appReady).toBe(true);
  });

  it('multiple middlewares are composed in order', () => {
    const order = [];

    store.use(function (s) {
      return function (next) {
        return function (patch) {
          order.push('A-before');
          var result = next(patch);
          order.push('A-after');
          return result;
        };
      };
    });

    store.use(function (s) {
      return function (next) {
        return function (patch) {
          order.push('B-before');
          var result = next(patch);
          order.push('B-after');
          return result;
        };
      };
    });

    store.setState({ appReady: true });

    expect(order).toEqual(['A-before', 'B-before', 'B-after', 'A-after']);
  });

  it('middleware can modify the patch', () => {
    store.use(function (s) {
      return function (next) {
        return function (patch) {
          return next({ ...patch, appReady: true });
        };
      };
    });

    store.setState({ userSession: { openid: 'x' } });

    const state = store.getState();
    expect(state.userSession).toEqual({ openid: 'x' });
    expect(state.appReady).toBe(true);
  });

  it('subscribe still works with middleware', () => {
    const listener = jest.fn();
    store.subscribe(listener);

    store.use(function (s) {
      return function (next) {
        return function (patch) {
          return next(patch);
        };
      };
    });

    store.setState({ appReady: true });
    expect(listener).toHaveBeenCalled();
  });

  it('getState/setState/resetState/subscribe all still work', () => {
    expect(store.getState().appReady).toBe(false);

    store.setState({ appReady: true });
    expect(store.getState().appReady).toBe(true);

    store.resetState();
    expect(store.getState().appReady).toBe(false);

    const listener = jest.fn();
    const unsub = store.subscribe(listener);
    store.setState({ appReady: true });
    expect(listener).toHaveBeenCalled();
    unsub();
  });
});
