jest.mock('wx-server-sdk', () => ({
  init: jest.fn(),
  getWXContext: jest.fn().mockReturnValue({
    OPENID: 'test-openid',
    APPID: 'test-appid',
    UNIONID: 'test-unionid'
  }),
  DYNAMIC_CURRENT_ENV: 'test-env'
}), { virtual: true });

describe('cloudfunctions/getOrderStats', () => {
  let main;
  let cloud;

  beforeEach(() => {
    jest.resetModules();
    cloud = require('wx-server-sdk');
    const cloudFunction = require('../../cloudfunctions/getOrderStats/index');
    main = cloudFunction.main;
  });

  it('returns expected stats object', async () => {
    const result = await main();

    expect(result).toEqual({
      totalOrders: 128,
      pendingPayment: 18,
      pendingShipment: 9,
      completed: 101
    });
  });

  it('calls cloud.init with DYNAMIC_CURRENT_ENV', () => {
    expect(cloud.init).toHaveBeenCalledWith({
      env: 'test-env'
    });
  });
});
