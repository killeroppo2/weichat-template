const fs = require('fs')
const path = require('path')

jest.mock('fs')

const { removePlugin, pluginExists } = require('../../scripts/plugin-remove')

describe('scripts/plugin-remove', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('pluginExists', () => {
    it('should return false when name is empty', () => {
      expect(pluginExists('')).toBe(false)
    })

    it('should return true when plugin directory exists', () => {
      fs.existsSync.mockReturnValue(true)
      expect(pluginExists('wx-share')).toBe(true)
    })

    it('should return false when plugin directory does not exist', () => {
      fs.existsSync.mockReturnValue(false)
      expect(pluginExists('wx-share')).toBe(false)
    })

    it('should check correct path', () => {
      fs.existsSync.mockReturnValue(false)
      pluginExists('wx-pay')
      expect(fs.existsSync).toHaveBeenCalledWith(
        expect.stringContaining(path.join('miniprogram', 'plugins', 'wx-pay'))
      )
    })
  })

  describe('removePlugin', () => {
    it('should return error when name is empty', () => {
      var result = removePlugin('')
      expect(result.success).toBe(false)
      expect(result.error).toContain('required')
    })

    it('should return error when plugin is not installed', () => {
      fs.existsSync.mockReturnValue(false)
      var result = removePlugin('wx-share')
      expect(result.success).toBe(false)
      expect(result.error).toContain('not installed')
    })

    it('should remove plugin directory when it exists', () => {
      fs.existsSync.mockReturnValue(true)
      fs.rmSync.mockReturnValue(undefined)

      var result = removePlugin('wx-share')
      expect(result.success).toBe(true)
      expect(result.pluginName).toBe('wx-share')
      expect(fs.rmSync).toHaveBeenCalledWith(
        expect.stringContaining(path.join('miniprogram', 'plugins', 'wx-share')),
        { recursive: true }
      )
    })
  })
})
