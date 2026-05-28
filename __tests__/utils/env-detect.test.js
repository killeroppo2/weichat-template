const { getEnvironment, isDevTools, isSimulator, isProduction } = require('../../miniprogram/utils/env-detect')

describe('utils/env-detect', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('getEnvironment', () => {
    it('should return environment info object', () => {
      const env = getEnvironment()
      expect(env).toHaveProperty('platform')
      expect(env).toHaveProperty('version')
      expect(env).toHaveProperty('SDKVersion')
      expect(env).toHaveProperty('isDevTools')
      expect(env).toHaveProperty('envVersion')
    })

    it('should get envVersion from wx.getAccountInfoSync', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'release', version: '1.2.3' }
      })

      const env = getEnvironment()
      expect(env.envVersion).toBe('release')
      expect(env.version).toBe('1.2.3')
    })

    it('should handle missing miniProgram info', () => {
      wx.getAccountInfoSync.mockReturnValue({})

      const env = getEnvironment()
      expect(env.envVersion).toBe('develop')
      expect(env.version).toBe('')
    })

    it('should handle wx.getAccountInfoSync throwing', () => {
      wx.getAccountInfoSync.mockImplementation(() => {
        throw new Error('not supported')
      })

      const env = getEnvironment()
      expect(env.envVersion).toBe('develop')
    })
  })

  describe('isDevTools', () => {
    it('should return false when platform is not devtools', () => {
      wx.getSystemInfoSync = jest.fn().mockReturnValue({ platform: 'ios' })
      expect(isDevTools()).toBe(false)
    })

    it('should return true when platform is devtools', () => {
      wx.getSystemInfoSync = jest.fn().mockReturnValue({ platform: 'devtools' })
      expect(isDevTools()).toBe(true)
    })

    it('should handle missing getSystemInfoSync', () => {
      const original = wx.getSystemInfoSync
      wx.getSystemInfoSync = undefined
      expect(isDevTools()).toBe(false)
      wx.getSystemInfoSync = original
    })
  })

  describe('isSimulator', () => {
    it('should return true for devtools platform', () => {
      wx.getSystemInfoSync = jest.fn().mockReturnValue({ platform: 'devtools' })
      expect(isSimulator()).toBe(true)
    })

    it('should return true for simulator platform', () => {
      wx.getSystemInfoSync = jest.fn().mockReturnValue({ platform: 'simulator' })
      expect(isSimulator()).toBe(true)
    })

    it('should return false for ios platform', () => {
      wx.getSystemInfoSync = jest.fn().mockReturnValue({ platform: 'ios' })
      expect(isSimulator()).toBe(false)
    })

    it('should return false for android platform', () => {
      wx.getSystemInfoSync = jest.fn().mockReturnValue({ platform: 'android' })
      expect(isSimulator()).toBe(false)
    })
  })

  describe('isProduction', () => {
    it('should return true when envVersion is release', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'release' }
      })
      expect(isProduction()).toBe(true)
    })

    it('should return false when envVersion is develop', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'develop' }
      })
      expect(isProduction()).toBe(false)
    })

    it('should return false when envVersion is trial', () => {
      wx.getAccountInfoSync.mockReturnValue({
        miniProgram: { envVersion: 'trial' }
      })
      expect(isProduction()).toBe(false)
    })
  })
})
