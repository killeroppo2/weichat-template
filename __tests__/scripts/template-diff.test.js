jest.mock('fs')

var fs = require('fs')
var path = require('path')
var {
  categorizeFile,
  getTemplateVersion,
  getInfrastructureFiles,
  collectFiles,
  INFRASTRUCTURE_PATTERNS,
  BUSINESS_PATTERNS
} = require('../../scripts/template-diff')

describe('template-diff', function () {
  beforeEach(function () {
    jest.resetAllMocks()
  })

  describe('categorizeFile', function () {
    it('categorizes scripts/ files as infrastructure', function () {
      expect(categorizeFile('scripts/module-check.js')).toBe('infrastructure')
      expect(categorizeFile('scripts/create-app.js')).toBe('infrastructure')
    })

    it('categorizes miniprogram/config/ files as infrastructure', function () {
      expect(categorizeFile('miniprogram/config/index.js')).toBe('infrastructure')
      expect(categorizeFile('miniprogram/config/env.js')).toBe('infrastructure')
    })

    it('categorizes miniprogram/constants/ files as infrastructure', function () {
      expect(categorizeFile('miniprogram/constants/api.js')).toBe('infrastructure')
    })

    it('categorizes miniprogram/core/ files as infrastructure', function () {
      expect(categorizeFile('miniprogram/core/plugin.js')).toBe('infrastructure')
    })

    it('categorizes miniprogram/utils/ files as infrastructure', function () {
      expect(categorizeFile('miniprogram/utils/request.js')).toBe('infrastructure')
    })

    it('categorizes miniprogram/pages/ files as business', function () {
      expect(categorizeFile('miniprogram/pages/index/index.js')).toBe('business')
    })

    it('categorizes miniprogram/services/ files as business', function () {
      expect(categorizeFile('miniprogram/services/modules/order.js')).toBe('business')
    })

    it('categorizes other files as other', function () {
      expect(categorizeFile('miniprogram/app.js')).toBe('other')
      expect(categorizeFile('miniprogram/components/app-card/index.js')).toBe('other')
      expect(categorizeFile('package.json')).toBe('other')
    })
  })

  describe('getTemplateVersion', function () {
    it('returns version from package.json', function () {
      fs.existsSync.mockReturnValue(true)
      fs.readFileSync.mockReturnValue(JSON.stringify({
        name: 'test',
        templateVersion: '1.0.0'
      }))

      var version = getTemplateVersion('/fake/package.json')

      expect(version).toBe('1.0.0')
    })

    it('returns null when templateVersion is missing', function () {
      fs.existsSync.mockReturnValue(true)
      fs.readFileSync.mockReturnValue(JSON.stringify({ name: 'test' }))

      var version = getTemplateVersion('/fake/package.json')

      expect(version).toBeNull()
    })

    it('returns null when file does not exist', function () {
      fs.existsSync.mockReturnValue(false)

      var version = getTemplateVersion('/nonexistent/package.json')

      expect(version).toBeNull()
    })
  })

  describe('collectFiles', function () {
    it('collects files from a flat directory', function () {
      fs.existsSync.mockReturnValue(true)
      fs.readdirSync.mockReturnValue(['a.js', 'b.js'])
      fs.statSync.mockReturnValue({ isDirectory: function () { return false } })

      var result = collectFiles('/fake/dir', 'prefix')

      expect(result).toEqual(['prefix/a.js', 'prefix/b.js'])
    })

    it('collects files recursively from subdirectories', function () {
      fs.existsSync.mockReturnValue(true)
      fs.readdirSync
        .mockReturnValueOnce(['sub', 'file.js'])
        .mockReturnValueOnce(['nested.js'])

      fs.statSync.mockImplementation(function (p) {
        return {
          isDirectory: function () {
            return p.endsWith('sub')
          }
        }
      })

      var result = collectFiles('/fake/dir', 'base')

      expect(result).toContain('base/file.js')
      expect(result).toContain('base/sub/nested.js')
    })

    it('returns empty array for non-existent directory', function () {
      fs.existsSync.mockReturnValue(false)

      var result = collectFiles('/nonexistent', 'prefix')

      expect(result).toEqual([])
    })
  })

  describe('INFRASTRUCTURE_PATTERNS', function () {
    it('includes expected patterns', function () {
      expect(INFRASTRUCTURE_PATTERNS).toContain('scripts/')
      expect(INFRASTRUCTURE_PATTERNS).toContain('miniprogram/config/')
      expect(INFRASTRUCTURE_PATTERNS).toContain('miniprogram/constants/')
      expect(INFRASTRUCTURE_PATTERNS).toContain('miniprogram/core/')
      expect(INFRASTRUCTURE_PATTERNS).toContain('miniprogram/utils/')
    })
  })

  describe('BUSINESS_PATTERNS', function () {
    it('includes expected patterns', function () {
      expect(BUSINESS_PATTERNS).toContain('miniprogram/pages/')
      expect(BUSINESS_PATTERNS).toContain('miniprogram/services/')
    })
  })
})
