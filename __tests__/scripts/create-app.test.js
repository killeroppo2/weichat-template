jest.mock('fs')

var fs = require('fs')
var path = require('path')
var {
  resolveModules,
  getModuleFiles,
  categorizeFiles,
  loadManifests,
  copyDirRecursive
} = require('../../scripts/create-app')

describe('create-app', function () {
  beforeEach(function () {
    jest.resetAllMocks()
  })

  describe('loadManifests', function () {
    it('reads all JSON manifests from a directory', function () {
      var m1 = { name: 'event-bus', depends: [], files: ['utils/event-bus.js'] }
      var m2 = { name: 'websocket', depends: ['event-bus'], files: ['utils/websocket.js'] }

      fs.readdirSync.mockReturnValue(['event-bus.json', 'websocket.json', 'readme.md'])
      fs.readFileSync
        .mockReturnValueOnce(JSON.stringify(m1))
        .mockReturnValueOnce(JSON.stringify(m2))

      var result = loadManifests('/fake/manifests')

      expect(result['event-bus']).toEqual(m1)
      expect(result['websocket']).toEqual(m2)
      expect(Object.keys(result)).toHaveLength(2)
    })

    it('filters non-JSON files', function () {
      var m1 = { name: 'security', depends: [], files: ['utils/security.js'] }

      fs.readdirSync.mockReturnValue(['.DS_Store', 'security.json'])
      fs.readFileSync.mockReturnValue(JSON.stringify(m1))

      var result = loadManifests('/fake/dir')

      expect(Object.keys(result)).toHaveLength(1)
      expect(result['security']).toEqual(m1)
    })
  })

  describe('resolveModules', function () {
    var manifests = {
      'event-bus': { name: 'event-bus', depends: [], files: ['utils/event-bus.js'] },
      'websocket': { name: 'websocket', depends: ['event-bus'], files: ['utils/websocket.js'] },
      'network-monitor': { name: 'network-monitor', depends: ['event-bus'], files: ['utils/network-monitor.js'] },
      'offline-queue': { name: 'offline-queue', depends: ['event-bus', 'network-monitor'], files: ['utils/offline-queue.js'] },
      'image': { name: 'image', depends: [], files: ['utils/image.js'] },
      'security': { name: 'security', depends: [], files: ['utils/security.js'] }
    }

    it('resolves a single module with no dependencies', function () {
      var result = resolveModules(['image'], manifests)

      expect(result).toEqual(['image'])
    })

    it('resolves transitive dependencies', function () {
      var result = resolveModules(['offline-queue'], manifests)

      expect(result).toContain('offline-queue')
      expect(result).toContain('event-bus')
      expect(result).toContain('network-monitor')
      expect(result).toHaveLength(3)
    })

    it('resolves direct dependencies', function () {
      var result = resolveModules(['websocket'], manifests)

      expect(result).toContain('websocket')
      expect(result).toContain('event-bus')
      expect(result).toHaveLength(2)
    })

    it('deduplicates shared dependencies', function () {
      var result = resolveModules(['websocket', 'network-monitor'], manifests)

      expect(result).toContain('websocket')
      expect(result).toContain('network-monitor')
      expect(result).toContain('event-bus')
      expect(result).toHaveLength(3)
    })

    it('handles empty selection', function () {
      var result = resolveModules([], manifests)

      expect(result).toEqual([])
    })

    it('skips unknown modules', function () {
      var result = resolveModules(['unknown-module'], manifests)

      expect(result).toEqual([])
    })

    it('returns sorted module names', function () {
      var result = resolveModules(['security', 'image'], manifests)

      expect(result).toEqual(['image', 'security'])
    })
  })

  describe('getModuleFiles', function () {
    var manifests = {
      'event-bus': { name: 'event-bus', depends: [], files: ['utils/event-bus.js'] },
      'websocket': { name: 'websocket', depends: ['event-bus'], files: ['utils/websocket.js'] },
      'image': { name: 'image', depends: [], files: ['utils/image.js'] }
    }

    it('returns files for a single module', function () {
      var result = getModuleFiles(['image'], manifests)

      expect(result).toEqual(['utils/image.js'])
    })

    it('returns files for multiple modules', function () {
      var result = getModuleFiles(['event-bus', 'websocket'], manifests)

      expect(result).toContain('utils/event-bus.js')
      expect(result).toContain('utils/websocket.js')
    })

    it('deduplicates file paths', function () {
      var duplicateManifests = {
        'mod-a': { name: 'mod-a', depends: [], files: ['utils/shared.js'] },
        'mod-b': { name: 'mod-b', depends: [], files: ['utils/shared.js'] }
      }
      var result = getModuleFiles(['mod-a', 'mod-b'], duplicateManifests)

      expect(result).toEqual(['utils/shared.js'])
    })

    it('returns empty array for unknown modules', function () {
      var result = getModuleFiles(['nonexistent'], manifests)

      expect(result).toEqual([])
    })

    it('returns empty array for empty input', function () {
      var result = getModuleFiles([], manifests)

      expect(result).toEqual([])
    })

    it('returns sorted file paths', function () {
      var result = getModuleFiles(['websocket', 'event-bus', 'image'], manifests)

      expect(result).toEqual(['utils/event-bus.js', 'utils/image.js', 'utils/websocket.js'])
    })
  })

  describe('categorizeFiles', function () {
    it('returns pages, services, and components for a valid starter', function () {
      var manifest = {
        name: 'ecommerce',
        pages: ['product-list', 'cart'],
        services: ['product', 'cart'],
        components: ['app-price']
      }

      fs.existsSync.mockReturnValue(true)
      fs.readFileSync.mockReturnValue(JSON.stringify(manifest))

      var result = categorizeFiles('ecommerce')

      expect(result.pages).toEqual(['product-list', 'cart'])
      expect(result.services).toEqual(['product', 'cart'])
      expect(result.components).toEqual(['app-price'])
    })

    it('returns empty arrays for nonexistent starter', function () {
      fs.existsSync.mockReturnValue(false)

      var result = categorizeFiles('nonexistent')

      expect(result).toEqual({ pages: [], services: [], components: [] })
    })

    it('returns empty arrays when manifest has no pages/services/components', function () {
      var manifest = { name: 'minimal' }

      fs.existsSync.mockReturnValue(true)
      fs.readFileSync.mockReturnValue(JSON.stringify(manifest))

      var result = categorizeFiles('minimal')

      expect(result.pages).toEqual([])
      expect(result.services).toEqual([])
      expect(result.components).toEqual([])
    })
  })

  describe('copyDirRecursive', function () {
    it('copies files from source to destination', function () {
      fs.readdirSync.mockReturnValue(['file1.js', 'file2.js'])
      fs.statSync.mockReturnValue({ isDirectory: function () { return false } })
      fs.mkdirSync.mockReturnValue(undefined)
      fs.copyFileSync.mockReturnValue(undefined)

      copyDirRecursive('/src', '/dest')

      expect(fs.mkdirSync).toHaveBeenCalledWith('/dest', { recursive: true })
      expect(fs.copyFileSync).toHaveBeenCalledTimes(2)
    })

    it('recursively copies subdirectories', function () {
      fs.mkdirSync.mockReturnValue(undefined)
      fs.copyFileSync.mockReturnValue(undefined)
      fs.readdirSync
        .mockReturnValueOnce(['subdir'])
        .mockReturnValueOnce(['index.js'])
      fs.statSync
        .mockReturnValueOnce({ isDirectory: function () { return true } })
        .mockReturnValueOnce({ isDirectory: function () { return false } })

      copyDirRecursive('/src', '/dest')

      expect(fs.mkdirSync).toHaveBeenCalledWith('/dest', { recursive: true })
      expect(fs.mkdirSync).toHaveBeenCalledWith('/dest/subdir', { recursive: true })
      expect(fs.copyFileSync).toHaveBeenCalledWith('/src/subdir/index.js', '/dest/subdir/index.js')
    })
  })
})
