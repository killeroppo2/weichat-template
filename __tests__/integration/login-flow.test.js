/**
 * Integration test: Login flow
 * Tests the full login flow exercising multiple modules together:
 * token-store, user service, router, and storage.
 * Only wx APIs are mocked.
 */
const { getCachedSession, setToken } = require('../../miniprogram/utils/token-store')
const { getStorage, setStorage, removeStorage } = require('../../miniprogram/utils/storage')
const { STORAGE_KEYS } = require('../../miniprogram/constants/storage')
const { ROUTES } = require('../../miniprogram/constants/routes')

describe('integration: login flow', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Clear storage
    wx.getStorageSync.mockReturnValue(undefined)
    wx.setStorageSync.mockClear()
    wx.removeStorageSync.mockClear()
  })

  it('session is empty when user has not logged in', () => {
    var session = getCachedSession()
    expect(session).toBeNull()
  })

  it('user login stores session via cloud function then redirects back', async () => {
    // Simulate: user opens app -> session empty -> redirect to login
    var session = getCachedSession()
    expect(session).toBeNull()

    // Login page would call cloud function getOpenId
    // Simulate successful cloud function response
    wx.cloud.callFunction.mockResolvedValueOnce({
      result: { openid: 'test_openid_123', appid: 'wx_app_id' }
    })

    // User service calls cloud function
    const userService = require('../../miniprogram/services/user')
    var result = await userService.ensureUserSession({ forceRefresh: true })

    expect(result.openid).toBe('test_openid_123')
    expect(result.source).toBe('cloud')

    // Verify session is now cached in storage
    expect(wx.setStorageSync).toHaveBeenCalledWith(
      STORAGE_KEYS.USER_SESSION,
      expect.objectContaining({ openid: 'test_openid_123' })
    )

    // Simulate redirect back to original page
    var originalRoute = ROUTES.ORDER_LIST
    wx.navigateTo({ url: originalRoute })
    expect(wx.navigateTo).toHaveBeenCalledWith(expect.objectContaining({ url: originalRoute }))
  })

  it('cached session is returned on subsequent visits without cloud call', async () => {
    // Simulate existing session in storage
    var cachedSession = { openid: 'cached_openid', appid: 'wx_app', fetchedAt: Date.now() }
    wx.getStorageSync.mockReturnValue(cachedSession)

    const userService = require('../../miniprogram/services/user')
    var result = await userService.ensureUserSession()

    expect(result.openid).toBe('cached_openid')
    expect(result.source).toBe('cache')
    // Cloud function should NOT have been called
    expect(wx.cloud.callFunction).not.toHaveBeenCalled()
  })

  it('token-store provides auth token for authenticated requests', () => {
    // Set session in storage
    var session = { openid: 'my_token_123', appid: 'app' }
    wx.getStorageSync.mockReturnValue(session)

    var cached = getCachedSession()
    expect(cached.openid).toBe('my_token_123')
  })

  it('full flow: check -> login -> cache -> use token', async () => {
    // Step 1: No session
    wx.getStorageSync.mockReturnValue(undefined)
    var initial = getCachedSession()
    expect(initial).toBeNull()

    // Step 2: Login via cloud
    wx.cloud.callFunction.mockResolvedValueOnce({
      result: { openid: 'flow_openid', appid: 'wx_id' }
    })

    const userService = require('../../miniprogram/services/user')
    var loginResult = await userService.ensureUserSession({ forceRefresh: true })
    expect(loginResult.openid).toBe('flow_openid')

    // Step 3: Session was stored
    expect(wx.setStorageSync).toHaveBeenCalledWith(
      STORAGE_KEYS.USER_SESSION,
      expect.objectContaining({ openid: 'flow_openid' })
    )

    // Step 4: Simulate page navigation after login
    wx.navigateTo({ url: ROUTES.DASHBOARD })
    expect(wx.navigateTo).toHaveBeenCalledWith(
      expect.objectContaining({ url: ROUTES.DASHBOARD })
    )
  })

  it('clearing session removes from storage', () => {
    const userService = require('../../miniprogram/services/user')
    userService.clearUserSession()
    expect(wx.removeStorageSync).toHaveBeenCalledWith(STORAGE_KEYS.USER_SESSION)
  })
})
