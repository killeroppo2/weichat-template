/**
 * Integration test: Plugin lifecycle
 * Tests the plugin system with real hook registration and triggering.
 * Exercises core/plugin.js with actual plugin implementations.
 */
const { createPluginSystem } = require('../../miniprogram/core/plugin')

describe('integration: plugin lifecycle', () => {
  var pluginSystem

  beforeEach(() => {
    pluginSystem = createPluginSystem()
  })

  it('full lifecycle: register -> request hook -> response hook -> error hook', () => {
    var requestLog = []
    var responseLog = []
    var errorLog = []

    // Create a logging plugin
    var loggingPlugin = {
      name: 'integration-logger',
      install: function (ctx) {
        ctx.hook('onRequest', function (config) {
          requestLog.push(config)
          return config
        })
        ctx.hook('onResponse', function (response) {
          responseLog.push(response)
          return response
        })
        ctx.hook('onError', function (error) {
          errorLog.push(error)
        })
      }
    }

    // Register plugin
    pluginSystem.register(loggingPlugin)
    expect(pluginSystem.getPlugin('integration-logger')).toBe(loggingPlugin)

    // Simulate request
    var requestConfig = { url: '/api/orders', method: 'GET' }
    pluginSystem.hook('onRequest', requestConfig)
    expect(requestLog.length).toBe(1)
    expect(requestLog[0].url).toBe('/api/orders')

    // Simulate response
    var response = { data: [{ id: 1 }], statusCode: 200 }
    pluginSystem.hook('onResponse', response)
    expect(responseLog.length).toBe(1)
    expect(responseLog[0].statusCode).toBe(200)

    // Simulate error
    var error = { message: 'Network error', code: -1 }
    pluginSystem.hook('onError', error)
    expect(errorLog.length).toBe(1)
    expect(errorLog[0].message).toBe('Network error')
  })

  it('multiple plugins receive the same hooks', () => {
    var plugin1Calls = []
    var plugin2Calls = []

    var plugin1 = {
      name: 'plugin-1',
      install: function (ctx) {
        ctx.hook('onRequest', function (config) {
          plugin1Calls.push(config)
        })
      }
    }

    var plugin2 = {
      name: 'plugin-2',
      install: function (ctx) {
        ctx.hook('onRequest', function (config) {
          plugin2Calls.push(config)
        })
      }
    }

    pluginSystem.register(plugin1)
    pluginSystem.register(plugin2)

    pluginSystem.hook('onRequest', { url: '/test' })
    expect(plugin1Calls.length).toBe(1)
    expect(plugin2Calls.length).toBe(1)
  })

  it('plugins can hook into navigation', () => {
    var navigationLog = []

    var navPlugin = {
      name: 'nav-tracker',
      install: function (ctx) {
        ctx.hook('onNavigate', function (route) {
          navigationLog.push(route)
        })
      }
    }

    pluginSystem.register(navPlugin)
    pluginSystem.hook('onNavigate', '/pages/order-list/index')
    pluginSystem.hook('onNavigate', '/pages/order-detail/index')

    expect(navigationLog).toEqual([
      '/pages/order-list/index',
      '/pages/order-detail/index'
    ])
  })

  it('plugins can hook into state changes', () => {
    var stateChanges = []

    var statePlugin = {
      name: 'state-watcher',
      install: function (ctx) {
        ctx.hook('onStateChange', function (change) {
          stateChanges.push(change)
        })
      }
    }

    pluginSystem.register(statePlugin)
    pluginSystem.hook('onStateChange', { key: 'user', value: { name: 'Test' } })

    expect(stateChanges.length).toBe(1)
    expect(stateChanges[0].key).toBe('user')
  })

  it('plugin errors are caught and do not crash the system', () => {
    var errorPlugin = {
      name: 'error-plugin',
      install: function (ctx) {
        ctx.hook('onRequest', function () {
          throw new Error('Plugin crashed!')
        })
      }
    }

    var goodPlugin = {
      name: 'good-plugin',
      install: function (ctx) {
        ctx.hook('onRequest', function () {
          return 'success'
        })
      }
    }

    pluginSystem.register(errorPlugin)
    pluginSystem.register(goodPlugin)

    // Should not throw
    var results = pluginSystem.hook('onRequest', { url: '/test' })
    expect(results.length).toBe(2)
    expect(results[0]).toBeUndefined()
    expect(results[1]).toBe('success')
  })

  it('cannot register duplicate plugin names', () => {
    var plugin = {
      name: 'unique-plugin',
      install: function () {}
    }

    pluginSystem.register(plugin)
    expect(function () {
      pluginSystem.register(plugin)
    }).toThrow('already registered')
  })

  it('getAllPlugins returns all registered plugins', () => {
    pluginSystem.register({ name: 'a', install: function () {} })
    pluginSystem.register({ name: 'b', install: function () {} })

    var all = pluginSystem.getAllPlugins()
    expect(all.length).toBe(2)
    expect(all[0].name).toBe('a')
    expect(all[1].name).toBe('b')
  })

  it('reset clears all plugins and hooks', () => {
    var called = false
    pluginSystem.register({
      name: 'temp',
      install: function (ctx) {
        ctx.hook('onRequest', function () { called = true })
      }
    })

    pluginSystem.reset()
    pluginSystem.hook('onRequest', {})
    expect(called).toBe(false)
    expect(pluginSystem.getAllPlugins().length).toBe(0)
  })

  it('plugin with options receives them during install', () => {
    var receivedOptions = null
    var configPlugin = {
      name: 'configurable',
      install: function (ctx, options) {
        receivedOptions = options
      }
    }

    pluginSystem.register(configPlugin, { debug: true, level: 'verbose' })
    expect(receivedOptions).toEqual({ debug: true, level: 'verbose' })
  })
})
