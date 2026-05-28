jest.mock('../../miniprogram/utils/storage', () => ({
  getStorage: jest.fn(),
  setStorage: jest.fn()
}));

const { getToken, setToken, getCachedSession } = require('../../miniprogram/utils/token-store');
const { getStorage, setStorage } = require('../../miniprogram/utils/storage');

describe('utils/token-store', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getToken', () => {
    it('returns openid from cached session', () => {
      getStorage.mockReturnValue({ openid: 'abc123' });
      expect(getToken()).toBe('abc123');
    });

    it('returns null when no session cached', () => {
      getStorage.mockReturnValue(null);
      expect(getToken()).toBeNull();
    });

    it('returns null when session has empty openid', () => {
      getStorage.mockReturnValue({ openid: '' });
      expect(getToken()).toBeNull();
    });

    it('returns null when session has no openid field', () => {
      getStorage.mockReturnValue({});
      expect(getToken()).toBeNull();
    });

    it('calls getStorage with USER_SESSION key', () => {
      getStorage.mockReturnValue(null);
      getToken();
      expect(getStorage).toHaveBeenCalledWith('user_session', null);
    });
  });

  describe('setToken', () => {
    it('sets token in session storage', () => {
      getStorage.mockReturnValue({ openid: 'old', appid: 'app1' });
      setToken('new-token');
      expect(setStorage).toHaveBeenCalledWith('user_session', { openid: 'new-token', appid: 'app1' });
    });

    it('creates session object if none exists', () => {
      getStorage.mockReturnValue(null);
      setToken('token123');
      expect(setStorage).toHaveBeenCalledWith('user_session', { openid: 'token123' });
    });
  });

  describe('getCachedSession', () => {
    it('returns full session object', () => {
      const session = { openid: 'abc', appid: 'app1', fetchedAt: 12345 };
      getStorage.mockReturnValue(session);
      expect(getCachedSession()).toEqual(session);
    });

    it('returns null when no session', () => {
      getStorage.mockReturnValue(null);
      expect(getCachedSession()).toBeNull();
    });
  });
});
