describe('store/actions', () => {
  let actions;
  let store;
  let ensureUserSession;
  let clearUserSession;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();

    store = {
      getState: jest.fn().mockReturnValue({ userSession: null, appReady: false }),
      setState: jest.fn()
    };

    ensureUserSession = jest.fn();
    clearUserSession = jest.fn();

    jest.doMock('../../miniprogram/store/index', () => store);
    jest.doMock('../../miniprogram/services/user', () => ({
      ensureUserSession,
      clearUserSession
    }));

    actions = require('../../miniprogram/store/actions');
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('bootstrapSession', () => {
    it('sets userSession and appReady on success', async () => {
      const session = { openid: 'test-id', source: 'cloud' };
      ensureUserSession.mockResolvedValue(session);

      const result = await actions.bootstrapSession();

      expect(store.setState).toHaveBeenCalledWith({
        userSession: session,
        appReady: true
      });
      expect(result).toEqual(session);
    });

    it('sets appReady true and throws on failure (resilience)', async () => {
      const error = new Error('network error');
      ensureUserSession.mockRejectedValue(error);

      await expect(actions.bootstrapSession()).rejects.toThrow('network error');
      expect(store.setState).toHaveBeenCalledWith({
        appReady: true
      });
    });
  });

  describe('refreshSession', () => {
    it('calls ensureUserSession with forceRefresh:true', async () => {
      const session = { openid: 'refreshed', source: 'cloud' };
      ensureUserSession.mockResolvedValue(session);

      const result = await actions.refreshSession();

      expect(ensureUserSession).toHaveBeenCalledWith({ forceRefresh: true });
      expect(store.setState).toHaveBeenCalledWith({ userSession: session });
      expect(result).toEqual(session);
    });
  });

  describe('refreshSessionIfNeeded', () => {
    it('returns session without refresh when session is fresh', async () => {
      const freshSession = { openid: 'fresh', fetchedAt: Date.now() };
      store.getState.mockReturnValue({ userSession: freshSession });

      const result = await actions.refreshSessionIfNeeded();

      expect(ensureUserSession).not.toHaveBeenCalled();
      expect(result).toEqual(freshSession);
    });

    it('refreshes when session is expired (fetchedAt > 30 min ago)', async () => {
      const expiredSession = { openid: 'old', fetchedAt: Date.now() - 31 * 60 * 1000 };
      store.getState.mockReturnValue({ userSession: expiredSession });

      const newSession = { openid: 'refreshed', source: 'cloud' };
      ensureUserSession.mockResolvedValue(newSession);

      const result = await actions.refreshSessionIfNeeded();

      expect(ensureUserSession).toHaveBeenCalledWith({ forceRefresh: true });
      expect(result).toEqual(newSession);
    });

    it('refreshes when no session exists', async () => {
      store.getState.mockReturnValue({ userSession: null });

      const newSession = { openid: 'new', source: 'cloud' };
      ensureUserSession.mockResolvedValue(newSession);

      const result = await actions.refreshSessionIfNeeded();

      expect(ensureUserSession).toHaveBeenCalledWith({ forceRefresh: true });
      expect(result).toEqual(newSession);
    });

    it('refreshes when session has no fetchedAt', async () => {
      store.getState.mockReturnValue({ userSession: { openid: 'x' } });

      const newSession = { openid: 'refreshed', source: 'cloud' };
      ensureUserSession.mockResolvedValue(newSession);

      const result = await actions.refreshSessionIfNeeded();

      expect(ensureUserSession).toHaveBeenCalledWith({ forceRefresh: true });
      expect(result).toEqual(newSession);
    });
  });

  describe('logout', () => {
    it('calls clearUserSession and sets userSession to null', () => {
      actions.logout();

      expect(clearUserSession).toHaveBeenCalled();
      expect(store.setState).toHaveBeenCalledWith({ userSession: null });
    });
  });
});
