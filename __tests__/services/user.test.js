describe('services/user', () => {
  let userService;
  let callFunction;
  let getStorage;
  let setStorage;
  let removeStorage;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();

    jest.doMock('../../miniprogram/config/index', () => ({
      getRuntimeConfig: jest.fn().mockReturnValue({
        cloud: {
          envId: 'test-env',
          traceUser: true,
          defaultFunctionName: 'getOpenId'
        }
      })
    }));

    callFunction = jest.fn().mockResolvedValue({
      result: { openid: 'mock-openid', appid: 'mock-appid', unionid: 'mock-unionid' }
    });

    jest.doMock('../../miniprogram/utils/cloud', () => ({
      callFunction
    }));

    getStorage = jest.fn().mockReturnValue(null);
    setStorage = jest.fn();
    removeStorage = jest.fn();

    jest.doMock('../../miniprogram/utils/storage', () => ({
      getStorage,
      setStorage,
      removeStorage
    }));

    userService = require('../../miniprogram/services/user');
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('fetchUserSession', () => {
    it('calls callFunction with defaultFunctionName and returns normalized session', async () => {
      const session = await userService.fetchUserSession();

      expect(callFunction).toHaveBeenCalledWith('getOpenId');
      expect(session.openid).toBe('mock-openid');
      expect(session.appid).toBe('mock-appid');
      expect(session.unionid).toBe('mock-unionid');
      expect(session.fetchedAt).toBeDefined();
      expect(typeof session.fetchedAt).toBe('number');
    });

    it('normalizes missing fields to empty strings', async () => {
      callFunction.mockResolvedValue({ result: {} });
      const session = await userService.fetchUserSession();

      expect(session.openid).toBe('');
      expect(session.appid).toBe('');
      expect(session.unionid).toBe('');
    });
  });

  describe('getCachedUserSession', () => {
    it('calls getStorage with USER_SESSION key', () => {
      getStorage.mockReturnValue({ openid: 'cached' });
      const result = userService.getCachedUserSession();

      expect(getStorage).toHaveBeenCalledWith('user_session', null);
      expect(result).toEqual({ openid: 'cached' });
    });

    it('returns null when no session cached', () => {
      getStorage.mockReturnValue(null);
      const result = userService.getCachedUserSession();
      expect(result).toBeNull();
    });
  });

  describe('cacheUserSession', () => {
    it('calls setStorage with USER_SESSION key and session data', () => {
      const session = { openid: 'test', appid: 'app1' };
      const result = userService.cacheUserSession(session);

      expect(setStorage).toHaveBeenCalledWith('user_session', session);
      expect(result).toEqual(session);
    });
  });

  describe('ensureUserSession', () => {
    it('returns cached session with source:cache when cache hit', async () => {
      getStorage.mockReturnValue({ openid: 'cached-id', fetchedAt: Date.now() });
      const result = await userService.ensureUserSession();

      expect(result.openid).toBe('cached-id');
      expect(result.source).toBe('cache');
      expect(callFunction).not.toHaveBeenCalled();
    });

    it('fetches and caches session with source:cloud on cache miss', async () => {
      getStorage.mockReturnValue(null);
      const result = await userService.ensureUserSession();

      expect(callFunction).toHaveBeenCalledWith('getOpenId');
      expect(setStorage).toHaveBeenCalled();
      expect(result.openid).toBe('mock-openid');
      expect(result.source).toBe('cloud');
    });

    it('fetches fresh session when forceRefresh is true', async () => {
      getStorage.mockReturnValue({ openid: 'cached-id', fetchedAt: Date.now() });
      const result = await userService.ensureUserSession({ forceRefresh: true });

      expect(callFunction).toHaveBeenCalledWith('getOpenId');
      expect(result.source).toBe('cloud');
    });

    it('fetches when cached session has no openid', async () => {
      getStorage.mockReturnValue({ openid: '', fetchedAt: Date.now() });
      const result = await userService.ensureUserSession();

      expect(callFunction).toHaveBeenCalled();
      expect(result.source).toBe('cloud');
    });
  });

  describe('clearUserSession', () => {
    it('calls removeStorage with USER_SESSION key', () => {
      userService.clearUserSession();
      expect(removeStorage).toHaveBeenCalledWith('user_session');
    });
  });
});
