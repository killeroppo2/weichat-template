jest.mock('wx-server-sdk', () => ({
  init: jest.fn(),
  getWXContext: jest.fn().mockReturnValue({
    OPENID: 'test-openid',
    APPID: 'test-appid',
    UNIONID: 'test-unionid'
  }),
  DYNAMIC_CURRENT_ENV: 'test-env'
}), { virtual: true });

describe('cloudfunctions/getOpenId', () => {
  let main;
  let cloud;

  beforeEach(() => {
    jest.resetModules();
    cloud = require('wx-server-sdk');
    const cloudFunction = require('../../cloudfunctions/getOpenId/index');
    main = cloudFunction.main;
  });

  it('returns openid, appid, unionid from WXContext', async () => {
    const result = await main({}, {});

    expect(result).toEqual({
      openid: 'test-openid',
      appid: 'test-appid',
      unionid: 'test-unionid'
    });
  });

  it('calls cloud.init with DYNAMIC_CURRENT_ENV', () => {
    expect(cloud.init).toHaveBeenCalledWith({
      env: 'test-env'
    });
  });

  it('calls cloud.getWXContext', async () => {
    await main({}, {});
    expect(cloud.getWXContext).toHaveBeenCalled();
  });
});
