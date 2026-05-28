jest.mock('../../miniprogram/services/user', () => ({
  getCachedUserSession: jest.fn()
}));

jest.mock('../../miniprogram/utils/router', () => ({
  navigateTo: jest.fn().mockResolvedValue(undefined),
  reLaunch: jest.fn().mockResolvedValue(undefined)
}));

const { hasValidSession, ensureAuthorized } = require('../../miniprogram/utils/auth');
const { getCachedUserSession } = require('../../miniprogram/services/user');
const router = require('../../miniprogram/utils/router');
const { ROUTES } = require('../../miniprogram/constants/routes');

describe('utils/auth', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('hasValidSession', () => {
    it('returns true when session has openid', () => {
      getCachedUserSession.mockReturnValue({ openid: 'abc123' });
      expect(hasValidSession()).toBe(true);
    });

    it('returns false when session is null', () => {
      getCachedUserSession.mockReturnValue(null);
      expect(hasValidSession()).toBe(false);
    });

    it('returns false when session has empty openid', () => {
      getCachedUserSession.mockReturnValue({ openid: '' });
      expect(hasValidSession()).toBe(false);
    });

    it('returns false when session has no openid field', () => {
      getCachedUserSession.mockReturnValue({});
      expect(hasValidSession()).toBe(false);
    });
  });

  describe('ensureAuthorized', () => {
    it('returns true when session is valid', () => {
      getCachedUserSession.mockReturnValue({ openid: 'valid' });
      const result = ensureAuthorized();
      expect(result).toBe(true);
      expect(router.navigateTo).not.toHaveBeenCalled();
    });

    it('returns false and navigates to login when no session with redirect=true (default)', () => {
      getCachedUserSession.mockReturnValue(null);
      const result = ensureAuthorized();
      expect(result).toBe(false);
      expect(router.navigateTo).toHaveBeenCalledWith(ROUTES.LOGIN, {
        redirect: ROUTES.DASHBOARD
      });
    });

    it('returns false without navigation when redirect=false', () => {
      getCachedUserSession.mockReturnValue(null);
      const result = ensureAuthorized({ redirect: false });
      expect(result).toBe(false);
      expect(router.navigateTo).not.toHaveBeenCalled();
      expect(router.reLaunch).not.toHaveBeenCalled();
    });

    it('uses reLaunch when mode is reLaunch', () => {
      getCachedUserSession.mockReturnValue(null);
      const result = ensureAuthorized({ mode: 'reLaunch' });
      expect(result).toBe(false);
      expect(router.reLaunch).toHaveBeenCalledWith(ROUTES.LOGIN, {
        redirect: ROUTES.DASHBOARD
      });
      expect(router.navigateTo).not.toHaveBeenCalled();
    });

    it('uses custom redirectTo', () => {
      getCachedUserSession.mockReturnValue(null);
      const result = ensureAuthorized({ redirectTo: '/pages/profile/index' });
      expect(result).toBe(false);
      expect(router.navigateTo).toHaveBeenCalledWith(ROUTES.LOGIN, {
        redirect: '/pages/profile/index'
      });
    });

    it('does not throw when redirect navigation fails', () => {
      getCachedUserSession.mockReturnValue(null);
      router.navigateTo.mockRejectedValue(new Error('nav error'));
      expect(() => ensureAuthorized()).not.toThrow();
    });
  });
});
