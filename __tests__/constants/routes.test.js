const { ROUTES } = require('../../miniprogram/constants/routes');

describe('constants/routes', () => {
  describe('ROUTES', () => {
    it('should have DASHBOARD route', () => {
      expect(ROUTES.DASHBOARD).toBe('/pages/dashboard/index');
    });

    it('should have HOME route', () => {
      expect(ROUTES.HOME).toBe('/pages/index/index');
    });

    it('should have PROFILE route', () => {
      expect(ROUTES.PROFILE).toBe('/pages/profile/index');
    });

    it('should have LOGIN route', () => {
      expect(ROUTES.LOGIN).toBe('/pages/login/index');
    });

    it('should have ORDER_LIST route', () => {
      expect(ROUTES.ORDER_LIST).toBe('/pages/order-list/index');
    });

    it('should have ORDER_FORM route', () => {
      expect(ROUTES.ORDER_FORM).toBe('/pages/order-form/index');
    });

    it('should have ORDER_DETAIL route', () => {
      expect(ROUTES.ORDER_DETAIL).toBe('/pages/order-detail/index');
    });

    it('should have ORDER_EDIT route', () => {
      expect(ROUTES.ORDER_EDIT).toBe('/pages/order-edit/index');
    });

    it('should have ERROR route', () => {
      expect(ROUTES.ERROR).toBe('/pages/error/index');
    });

    it('should have NETWORK route', () => {
      expect(ROUTES.NETWORK).toBe('/pages/network/index');
    });
  });
});
