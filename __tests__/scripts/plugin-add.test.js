const fs = require('fs')
const path = require('path')

jest.mock('fs')

const { addPlugin, validatePlugin } = require('../../scripts/plugin-add')

describe('scripts/plugin-add', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('validatePlugin', () => {
    it('should return invalid when name is empty', () => {
      var result = validatePlugin('')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('required')
    })

    it('should return invalid when source directory does not exist', () => {
      fs.existsSync.mockReturnValue(false)
      var result = validatePlugin('nonexistent')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('not found')
    })

    it('should return invalid when plugin is already installed', () => {
      fs.existsSync.mockReturnValueOnce(true).mockReturnValueOnce(true)
      var result = validatePlugin('wx-share')
      expect(result.valid).toBe(false)
      expect(result.error).toContain('already installed')
    })

    it('should return valid when source exists and target does not', () => {
      fs.existsSync.mockReturnValueOnce(true).mockReturnValueOnce(false)
      var result = validatePlugin('wx-share')
      expect(result.valid).toBe(true)
      expect(result.sourceDir).toContain('plugins')
      expect(result.targetDir).toContain(path.join('miniprogram', 'plugins'))
    })
  })

  describe('addPlugin', () => {
    it('should return error when validation fails', () => {
      fs.existsSync.mockReturnValue(false)
      var result = addPlugin('nonexistent')
      expect(result.success).toBe(false)
    })

    it('should copy files when plugin is valid', () => {
      fs.existsSync
        .mockReturnValueOnce(true)   // source dir exists
        .mockReturnValueOnce(false)  // target dir does not exist
        .mockReturnValueOnce(true)   // source index.js exists
      fs.mkdirSync.mockReturnValue(undefined)
      fs.copyFileSync.mockReturnValue(undefined)

      var result = addPlugin('wx-share')
      expect(result.success).toBe(true)
      expect(result.pluginName).toBe('wx-share')
      expect(fs.mkdirSync).toHaveBeenCalledWith(
        expect.stringContaining(path.join('miniprogram', 'plugins', 'wx-share')),
        { recursive: true }
      )
      expect(fs.copyFileSync).toHaveBeenCalled()
    })
  })
})
