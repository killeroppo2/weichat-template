jest.mock('fs')

var fs = require('fs')
var path = require('path')
var {
  parseManifests,
  buildDependencyGraph,
  checkModuleStatus,
  calculateImpact,
  validateDependencyGraph
} = require('../../scripts/module-check')

describe('module-check', function () {
  beforeEach(function () {
    jest.resetAllMocks()
  })

  describe('parseManifests', function () {
    it('reads and parses all JSON files in directory', function () {
      var manifest1 = {
        name: 'event-bus',
        description: 'Event system',
        depends: [],
        optional: [],
        removable: true,
        files: ['utils/event-bus.js']
      }
      var manifest2 = {
        name: 'websocket',
        description: 'WebSocket manager',
        depends: ['event-bus'],
        optional: ['network-monitor'],
        removable: true,
        files: ['utils/websocket.js']
      }

      fs.readdirSync.mockReturnValue(['event-bus.json', 'websocket.json'])
      fs.readFileSync
        .mockReturnValueOnce(JSON.stringify(manifest1))
        .mockReturnValueOnce(JSON.stringify(manifest2))

      var result = parseManifests('/fake/dir')

      expect(result).toHaveLength(2)
      expect(result[0]).toEqual(manifest1)
      expect(result[1]).toEqual(manifest2)
      expect(fs.readdirSync).toHaveBeenCalledWith('/fake/dir')
    })

    it('filters out non-JSON files', function () {
      fs.readdirSync.mockReturnValue(['readme.md', 'event-bus.json', '.DS_Store'])
      fs.readFileSync.mockReturnValue(
        JSON.stringify({ name: 'event-bus', depends: [], files: [] })
      )

      var result = parseManifests('/fake/dir')

      expect(result).toHaveLength(1)
      expect(fs.readFileSync).toHaveBeenCalledTimes(1)
    })
  })

  describe('buildDependencyGraph', function () {
    it('builds correct dependents and dependencies maps', function () {
      var manifests = [
        { name: 'event-bus', depends: [] },
        { name: 'websocket', depends: ['event-bus'] },
        { name: 'offline-queue', depends: ['event-bus', 'network-monitor'] },
        { name: 'network-monitor', depends: ['event-bus'] }
      ]

      var graph = buildDependencyGraph(manifests)

      expect(graph.dependents['event-bus']).toEqual(
        expect.arrayContaining(['websocket', 'offline-queue', 'network-monitor'])
      )
      expect(graph.dependents['network-monitor']).toEqual(['offline-queue'])
      expect(graph.dependents['websocket']).toEqual([])
      expect(graph.dependencies['websocket']).toEqual(['event-bus'])
    })

    it('handles modules with no dependencies', function () {
      var manifests = [
        { name: 'security', depends: [] },
        { name: 'image', depends: [] }
      ]

      var graph = buildDependencyGraph(manifests)

      expect(graph.dependents['security']).toEqual([])
      expect(graph.dependents['image']).toEqual([])
      expect(graph.dependencies['security']).toEqual([])
    })
  })

  describe('checkModuleStatus', function () {
    it('marks module as present when all files exist', function () {
      var manifests = [
        { name: 'validator', files: ['utils/validator.js', 'utils/schemas.js'] }
      ]
      fs.existsSync.mockReturnValue(true)

      var result = checkModuleStatus(manifests, '/base')

      expect(result[0].status).toBe('present')
      expect(result[0].files[0]).toEqual({ file: 'utils/validator.js', exists: true })
      expect(result[0].files[1]).toEqual({ file: 'utils/schemas.js', exists: true })
    })

    it('marks module as missing when any file is absent', function () {
      var manifests = [
        { name: 'theme', files: ['config/theme.js', 'styles/'] }
      ]
      fs.existsSync.mockImplementation(function (p) {
        return p === path.join('/base', 'config/theme.js')
      })

      var result = checkModuleStatus(manifests, '/base')

      expect(result[0].status).toBe('missing')
      expect(result[0].files[0].exists).toBe(true)
      expect(result[0].files[1].exists).toBe(false)
    })

    it('reports correct status for multiple modules', function () {
      var manifests = [
        { name: 'event-bus', files: ['utils/event-bus.js'] },
        { name: 'missing-mod', files: ['utils/nonexistent.js'] }
      ]
      fs.existsSync.mockImplementation(function (p) {
        return p.indexOf('event-bus') !== -1
      })

      var result = checkModuleStatus(manifests, '/base')

      expect(result[0].status).toBe('present')
      expect(result[1].status).toBe('missing')
    })
  })

  describe('calculateImpact', function () {
    it('returns direct dependents of a module', function () {
      var graph = {
        dependents: {
          'event-bus': ['websocket', 'network-monitor', 'offline-queue'],
          websocket: [],
          'network-monitor': ['offline-queue'],
          'offline-queue': []
        }
      }

      var impact = calculateImpact('event-bus', graph)

      expect(impact.module).toBe('event-bus')
      expect(impact.directDependents).toEqual(['websocket', 'network-monitor', 'offline-queue'])
    })

    it('calculates transitive impact', function () {
      var graph = {
        dependents: {
          'event-bus': ['network-monitor'],
          'network-monitor': ['offline-queue'],
          'offline-queue': []
        }
      }

      var impact = calculateImpact('event-bus', graph)

      expect(impact.allAffected).toEqual(
        expect.arrayContaining(['network-monitor', 'offline-queue'])
      )
    })

    it('returns empty arrays for module with no dependents', function () {
      var graph = {
        dependents: {
          security: []
        }
      }

      var impact = calculateImpact('security', graph)

      expect(impact.directDependents).toEqual([])
      expect(impact.allAffected).toEqual([])
    })

    it('handles module not in graph', function () {
      var graph = { dependents: {} }

      var impact = calculateImpact('unknown', graph)

      expect(impact.directDependents).toEqual([])
      expect(impact.allAffected).toEqual([])
    })
  })

  describe('validateDependencyGraph', function () {
    it('returns no issues for valid graph', function () {
      var manifests = [
        { name: 'event-bus', depends: [] },
        { name: 'websocket', depends: ['event-bus'] }
      ]
      var graph = buildDependencyGraph(manifests)

      var issues = validateDependencyGraph(manifests, graph)

      expect(issues).toEqual([])
    })

    it('detects missing dependency', function () {
      var manifests = [
        { name: 'websocket', depends: ['event-bus'] }
      ]
      var graph = buildDependencyGraph(manifests)

      var issues = validateDependencyGraph(manifests, graph)

      expect(issues).toHaveLength(1)
      expect(issues[0].module).toBe('websocket')
      expect(issues[0].type).toBe('missing_dependency')
      expect(issues[0].detail).toContain('event-bus')
    })

    it('detects multiple missing dependencies', function () {
      var manifests = [
        { name: 'offline-queue', depends: ['event-bus', 'network-monitor'] }
      ]
      var graph = buildDependencyGraph(manifests)

      var issues = validateDependencyGraph(manifests, graph)

      expect(issues).toHaveLength(2)
    })
  })
})
