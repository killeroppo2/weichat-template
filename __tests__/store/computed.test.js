describe('store/computed', () => {
  let store;
  let createComputed;

  beforeEach(() => {
    jest.resetModules();
    store = require('../../miniprogram/store/index');
    createComputed = require('../../miniprogram/store/computed').createComputed;
  });

  afterEach(() => {
    jest.resetModules();
  });

  it('computes initial values from state', () => {
    store.setState({ userSession: { openid: 'abc' } });

    const computed = createComputed(store, {
      isLoggedIn: function (state) { return !!state.userSession; }
    });

    expect(computed.isLoggedIn).toBe(true);
  });

  it('returns false for isLoggedIn when no session', () => {
    const computed = createComputed(store, {
      isLoggedIn: function (state) { return !!(state.userSession && state.userSession.openid); }
    });

    expect(computed.isLoggedIn).toBe(false);
  });

  it('updates computed values when state changes', () => {
    const computed = createComputed(store, {
      isLoggedIn: function (state) { return !!state.userSession; }
    });

    expect(computed.isLoggedIn).toBe(false);

    store.setState({ userSession: { openid: 'test' } });

    expect(computed.isLoggedIn).toBe(true);
  });

  it('supports multiple computed properties', () => {
    store.setState({ userSession: { openid: 'x' }, appReady: true });

    const computed = createComputed(store, {
      isLoggedIn: function (state) { return !!state.userSession; },
      isReady: function (state) { return state.appReady; }
    });

    expect(computed.isLoggedIn).toBe(true);
    expect(computed.isReady).toBe(true);
  });

  it('provides get method for accessing computed values', () => {
    store.setState({ appReady: true });

    const computed = createComputed(store, {
      ready: function (state) { return state.appReady; }
    });

    expect(computed.get('ready')).toBe(true);
  });

  it('recomputes on resetState', () => {
    store.setState({ userSession: { openid: 'abc' } });

    const computed = createComputed(store, {
      isLoggedIn: function (state) { return !!state.userSession; }
    });

    expect(computed.isLoggedIn).toBe(true);

    store.resetState();

    expect(computed.isLoggedIn).toBe(false);
  });
});
