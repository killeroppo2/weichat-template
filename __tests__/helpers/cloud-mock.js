/**
 * Factory function to create a mock for wx-server-sdk (cloud functions dependency).
 */
function createCloudMock() {
  return {
    init: jest.fn(),
    getWXContext: jest.fn().mockReturnValue({
      OPENID: 'test-openid',
      APPID: 'test-appid',
      UNIONID: 'test-unionid'
    }),
    DYNAMIC_CURRENT_ENV: 'test-env'
  };
}

module.exports = {
  createCloudMock
};
