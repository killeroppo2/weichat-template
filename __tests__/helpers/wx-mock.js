/**
 * Factory function to create a fresh wx mock object.
 * Use this for per-test isolation when you need a clean mock state.
 */
function createWxMock() {
  return {
    // Storage
    // WeChat's getStorageSync returns undefined for non-existent keys.
    getStorageSync: jest.fn().mockReturnValue(undefined),
    setStorageSync: jest.fn(),
    removeStorageSync: jest.fn(),
    clearStorageSync: jest.fn(),

    // UI Feedback
    showToast: jest.fn(),
    showLoading: jest.fn(),
    hideLoading: jest.fn(),
    showModal: jest.fn().mockImplementation(function (opts) {
      if (opts && opts.success) {
        opts.success({ confirm: true });
      }
    }),

    // Navigation
    navigateTo: jest.fn().mockImplementation(function (opts) {
      if (opts && opts.success) {
        opts.success();
      }
    }),
    redirectTo: jest.fn().mockImplementation(function (opts) {
      if (opts && opts.success) {
        opts.success();
      }
    }),
    reLaunch: jest.fn().mockImplementation(function (opts) {
      if (opts && opts.success) {
        opts.success();
      }
    }),
    switchTab: jest.fn().mockImplementation(function (opts) {
      if (opts && opts.success) {
        opts.success();
      }
    }),
    navigateBack: jest.fn().mockImplementation(function (opts) {
      if (opts && opts.success) {
        opts.success();
      }
    }),

    // Network
    request: jest.fn().mockImplementation(function (opts) {
      if (opts && opts.success) {
        opts.success({ statusCode: 200, data: { code: 0, data: {} } });
      }
    }),

    // Cloud
    cloud: {
      init: jest.fn(),
      callFunction: jest.fn().mockResolvedValue({}),
      uploadFile: jest.fn().mockResolvedValue({ fileID: '' })
    },

    // Account
    getAccountInfoSync: jest.fn().mockReturnValue({
      miniProgram: { envVersion: 'develop' }
    }),

    // Media
    chooseMedia: jest.fn().mockImplementation(function (opts) {
      if (opts && opts.success) {
        opts.success({ tempFiles: [{ tempFilePath: '/tmp/test.jpg' }] });
      }
    })
  };
}

/**
 * Reset all jest.fn() mocks on the global wx object.
 */
function resetAllWxMocks() {
  Object.keys(global.wx).forEach(function (key) {
    if (key === 'cloud') {
      Object.keys(global.wx.cloud).forEach(function (cloudKey) {
        if (typeof global.wx.cloud[cloudKey].mockReset === 'function') {
          global.wx.cloud[cloudKey].mockReset();
        }
      });
    } else if (typeof global.wx[key].mockReset === 'function') {
      global.wx[key].mockReset();
    }
  });
}

module.exports = {
  createWxMock,
  resetAllWxMocks
};
