const { createPluginSystem } = require('../../miniprogram/core/plugin')
const { wxLocationPlugin } = require('../../plugins/wx-location')

describe('plugins/wx-location', () => {
  let pluginSystem

  beforeEach(() => {
    pluginSystem = createPluginSystem()
    delete wxLocationPlugin.getLocation
    delete wxLocationPlugin.watchLocation
    delete wxLocationPlugin.stopWatch
  })

  it('should have correct name', () => {
    expect(wxLocationPlugin.name).toBe('wx-location')
  })

  it('should register onError hook', () => {
    pluginSystem.register(wxLocationPlugin)
    var handlers = pluginSystem.getHookHandlers('onError')
    expect(handlers.length).toBe(1)
  })

  it('should handle location-related errors', () => {
    pluginSystem.register(wxLocationPlugin)
    var results = pluginSystem.hook('onError', new Error('location permission denied'))
    expect(results[0].handled).toBe(true)
    expect(results[0].type).toBe('location_permission')
  })

  it('should ignore non-location errors', () => {
    pluginSystem.register(wxLocationPlugin)
    var results = pluginSystem.hook('onError', new Error('network timeout'))
    expect(results[0]).toBeUndefined()
  })

  describe('getLocation', () => {
    beforeEach(() => {
      pluginSystem.register(wxLocationPlugin)
    })

    it('should return location stub', () => {
      var loc = wxLocationPlugin.getLocation({ type: 'gcj02' })
      expect(loc).toHaveProperty('latitude')
      expect(loc).toHaveProperty('longitude')
      expect(loc).toHaveProperty('accuracy')
      expect(loc.options).toEqual({ type: 'gcj02' })
    })
  })

  describe('watchLocation', () => {
    beforeEach(() => {
      pluginSystem.register(wxLocationPlugin)
    })

    it('should return a watch id', () => {
      var id = wxLocationPlugin.watchLocation(function () {})
      expect(typeof id).toBe('number')
      expect(id).toBeGreaterThan(0)
    })

    it('should return incrementing ids', () => {
      var id1 = wxLocationPlugin.watchLocation(function () {})
      var id2 = wxLocationPlugin.watchLocation(function () {})
      expect(id2).toBe(id1 + 1)
    })
  })

  describe('stopWatch', () => {
    beforeEach(() => {
      pluginSystem.register(wxLocationPlugin)
    })

    it('should return true when stopping active watcher', () => {
      var id = wxLocationPlugin.watchLocation(function () {})
      expect(wxLocationPlugin.stopWatch(id)).toBe(true)
    })

    it('should return false for non-existent watcher', () => {
      expect(wxLocationPlugin.stopWatch(999)).toBe(false)
    })
  })
})
