jest.mock('../../miniprogram/utils/auth', () => ({
  ensureAuthorized: jest.fn()
}));

jest.mock('../../miniprogram/utils/router', () => ({
  redirectTo: jest.fn().mockResolvedValue()
}));

const { ensureAuthorized } = require('../../miniprogram/utils/auth');
const { redirectTo } = require('../../miniprogram/utils/router');

describe('behaviors/auth-guard', () => {
  let authGuard;
  let context;

  beforeEach(() => {
    jest.clearAllMocks();
    global.getCurrentPages = jest.fn().mockReturnValue([{ route: 'pages/dashboard/index' }]);
    // Re-require to get fresh module with mocks
    jest.isolateModules(() => {
      authGuard = require('../../miniprogram/behaviors/auth-guard');
    });
    context = {
      requireAuth: authGuard.methods.requireAuth,
      redirectIfGuest: authGuard.methods.redirectIfGuest
    };
  });

  describe('requireAuth', () => {
    it('should return true when user is authorized', () => {
      ensureAuthorized.mockReturnValue(true);

      const result = authGuard.methods.requireAuth.call(context);

      expect(result).toBe(true);
    });

    it('should return false when user is not authorized', () => {
      ensureAuthorized.mockReturnValue(false);

      const result = authGuard.methods.requireAuth.call(context);

      expect(result).toBe(false);
    });

    it('should call ensureAuthorized with redirect true and current route', () => {
      ensureAuthorized.mockReturnValue(true);
      global.getCurrentPages.mockReturnValue([{ route: 'pages/profile/index' }]);

      authGuard.methods.requireAuth.call(context);

      expect(ensureAuthorized).toHaveBeenCalledWith({
        redirect: true,
        redirectTo: '/pages/profile/index'
      });
    });

    it('should use DASHBOARD route when getCurrentPages is empty', () => {
      ensureAuthorized.mockReturnValue(true);
      global.getCurrentPages.mockReturnValue([]);

      authGuard.methods.requireAuth.call(context);

      expect(ensureAuthorized).toHaveBeenCalledWith({
        redirect: true,
        redirectTo: '/pages/dashboard/index'
      });
    });

    it('should pass redirect option from options parameter', () => {
      ensureAuthorized.mockReturnValue(true);

      authGuard.methods.requireAuth.call(context, { redirect: false });

      expect(ensureAuthorized).toHaveBeenCalledWith(
        expect.objectContaining({ redirect: false })
      );
    });
  });

  describe('redirectIfGuest', () => {
    it('should return true when user is authorized', () => {
      ensureAuthorized.mockReturnValue(true);

      const result = authGuard.methods.redirectIfGuest.call(context);

      expect(result).toBe(true);
    });

    it('should return false and call redirectTo when user is not authorized', () => {
      ensureAuthorized.mockReturnValue(false);

      const result = authGuard.methods.redirectIfGuest.call(context);

      expect(result).toBe(false);
      expect(redirectTo).toHaveBeenCalledWith('/pages/login/index', {
        redirect: '/pages/dashboard/index'
      });
    });

    it('should not call redirectTo when user is authorized', () => {
      ensureAuthorized.mockReturnValue(true);

      authGuard.methods.redirectIfGuest.call(context);

      expect(redirectTo).not.toHaveBeenCalled();
    });
  });
});
