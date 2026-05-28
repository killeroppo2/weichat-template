const { createThemeManager, THEMES } = require('../../miniprogram/config/theme')

describe('theme manager', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    wx.getStorageSync = jest.fn().mockReturnValue(undefined)
    wx.setStorageSync = jest.fn()
    wx.getSystemInfoSync = jest.fn().mockReturnValue({ theme: 'light' })
  })

  describe('THEMES constants', () => {
    it('should export theme constants', () => {
      expect(THEMES.LIGHT).toBe('light')
      expect(THEMES.DARK).toBe('dark')
      expect(THEMES.SYSTEM).toBe('system')
    })
  })

  describe('createThemeManager', () => {
    it('should return theme manager API', () => {
      const tm = createThemeManager()
      expect(tm.getTheme).toBeInstanceOf(Function)
      expect(tm.setTheme).toBeInstanceOf(Function)
      expect(tm.getResolvedTheme).toBeInstanceOf(Function)
      expect(tm.onThemeChange).toBeInstanceOf(Function)
      expect(tm.offThemeChange).toBeInstanceOf(Function)
      expect(tm.detectSystemTheme).toBeInstanceOf(Function)
    })

    it('should default to light theme', () => {
      const tm = createThemeManager()
      expect(tm.getTheme()).toBe('light')
    })

    it('should restore from storage', () => {
      wx.getStorageSync = jest.fn().mockReturnValue('dark')
      const tm = createThemeManager()
      expect(tm.getTheme()).toBe('dark')
    })

    it('should ignore invalid stored value', () => {
      wx.getStorageSync = jest.fn().mockReturnValue('invalid')
      const tm = createThemeManager()
      expect(tm.getTheme()).toBe('light')
    })
  })

  describe('setTheme', () => {
    it('should set theme to dark', () => {
      const tm = createThemeManager()
      tm.setTheme('dark')
      expect(tm.getTheme()).toBe('dark')
    })

    it('should set theme to system', () => {
      const tm = createThemeManager()
      tm.setTheme('system')
      expect(tm.getTheme()).toBe('system')
    })

    it('should persist to storage', () => {
      const tm = createThemeManager()
      tm.setTheme('dark')
      expect(wx.setStorageSync).toHaveBeenCalledWith('_app_theme', 'dark')
    })

    it('should ignore invalid theme', () => {
      const tm = createThemeManager()
      tm.setTheme('invalid')
      expect(tm.getTheme()).toBe('light')
    })

    it('should notify callbacks on resolved theme change', () => {
      const tm = createThemeManager()
      const cb = jest.fn()
      tm.onThemeChange(cb)
      tm.setTheme('dark')
      expect(cb).toHaveBeenCalledWith({ theme: 'dark', preference: 'dark' })
    })

    it('should not notify if resolved theme did not change', () => {
      const tm = createThemeManager()
      const cb = jest.fn()
      tm.onThemeChange(cb)
      tm.setTheme('light') // already light
      expect(cb).not.toHaveBeenCalled()
    })
  })

  describe('getResolvedTheme', () => {
    it('should return light for light preference', () => {
      const tm = createThemeManager()
      expect(tm.getResolvedTheme()).toBe('light')
    })

    it('should return dark for dark preference', () => {
      const tm = createThemeManager()
      tm.setTheme('dark')
      expect(tm.getResolvedTheme()).toBe('dark')
    })

    it('should use system detection for system preference', () => {
      wx.getSystemInfoSync = jest.fn().mockReturnValue({ theme: 'dark' })
      const tm = createThemeManager()
      tm.setTheme('system')
      expect(tm.getResolvedTheme()).toBe('dark')
    })

    it('should default to light if system detection fails', () => {
      wx.getSystemInfoSync = jest.fn().mockImplementation(() => { throw new Error('fail') })
      const tm = createThemeManager()
      tm.setTheme('system')
      expect(tm.getResolvedTheme()).toBe('light')
    })
  })

  describe('detectSystemTheme', () => {
    it('should return light for system light theme', () => {
      wx.getSystemInfoSync = jest.fn().mockReturnValue({ theme: 'light' })
      const tm = createThemeManager()
      expect(tm.detectSystemTheme()).toBe('light')
    })

    it('should return dark for system dark theme', () => {
      wx.getSystemInfoSync = jest.fn().mockReturnValue({ theme: 'dark' })
      const tm = createThemeManager()
      expect(tm.detectSystemTheme()).toBe('dark')
    })

    it('should return light on error', () => {
      wx.getSystemInfoSync = jest.fn().mockImplementation(() => { throw new Error('no') })
      const tm = createThemeManager()
      expect(tm.detectSystemTheme()).toBe('light')
    })
  })

  describe('onThemeChange / offThemeChange', () => {
    it('should register and fire callback', () => {
      const tm = createThemeManager()
      const cb = jest.fn()
      tm.onThemeChange(cb)
      tm.setTheme('dark')
      expect(cb).toHaveBeenCalledTimes(1)
    })

    it('should unregister callback', () => {
      const tm = createThemeManager()
      const cb = jest.fn()
      tm.onThemeChange(cb)
      tm.offThemeChange(cb)
      tm.setTheme('dark')
      expect(cb).not.toHaveBeenCalled()
    })

    it('should ignore non-function callbacks', () => {
      const tm = createThemeManager()
      expect(() => tm.onThemeChange(null)).not.toThrow()
    })

    it('should handle callback errors gracefully', () => {
      const tm = createThemeManager()
      const badCb = jest.fn().mockImplementation(() => { throw new Error('oops') })
      tm.onThemeChange(badCb)
      expect(() => tm.setTheme('dark')).not.toThrow()
    })
  })

  describe('THEMES property on manager', () => {
    it('should expose THEMES on the manager instance', () => {
      const tm = createThemeManager()
      expect(tm.THEMES).toEqual({ LIGHT: 'light', DARK: 'dark', SYSTEM: 'system' })
    })
  })
})
