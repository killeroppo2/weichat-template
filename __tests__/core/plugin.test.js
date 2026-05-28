const { createPluginSystem, SUPPORTED_HOOKS } = require('../../miniprogram/core/plugin')

describe('core/plugin', () => {
  let pluginSystem

  beforeEach(() => {
    pluginSystem = createPluginSystem()
  })

  describe('createPluginSystem', () => {
    it('should return plugin system with expected methods', () => {
      expect(pluginSystem.register).toBeInstanceOf(Function)
      expect(pluginSystem.getPlugin).toBeInstanceOf(Function)
      expect(pluginSystem.getAllPlugins).toBeInstanceOf(Function)
      expect(pluginSystem.hook).toBeInstanceOf(Function)
      expect(pluginSystem.reset).toBeInstanceOf(Function)
    })

    it('should expose SUPPORTED_HOOKS', () => {
      expect(pluginSystem.SUPPORTED_HOOKS).toEqual(SUPPORTED_HOOKS)
    })
  })

  describe('register', () => {
    it('should register a valid plugin', () => {
      const plugin = { name: 'test', install: jest.fn() }
      pluginSystem.register(plugin)

      expect(plugin.install).toHaveBeenCalled()
      expect(pluginSystem.getPlugin('test')).toBe(plugin)
    })

    it('should pass options to install', () => {
      const plugin = { name: 'test', install: jest.fn() }
      const opts = { debug: true }
      pluginSystem.register(plugin, opts)

      expect(plugin.install).toHaveBeenCalledWith(expect.any(Object), opts)
    })

    it('should throw if plugin has no name', () => {
      expect(() => {
        pluginSystem.register({ install: jest.fn() })
      }).toThrow('Plugin must have a name property')
    })

    it('should throw if plugin has no install function', () => {
      expect(() => {
        pluginSystem.register({ name: 'bad' })
      }).toThrow('Plugin must have an install function')
    })

    it('should throw if plugin is already registered', () => {
      const plugin = { name: 'dup', install: jest.fn() }
      pluginSystem.register(plugin)

      expect(() => {
        pluginSystem.register(plugin)
      }).toThrow('Plugin "dup" is already registered')
    })

    it('should provide hook function in install context', () => {
      let ctx
      const plugin = {
        name: 'ctx-test',
        install: function (context) { ctx = context }
      }
      pluginSystem.register(plugin)

      expect(ctx.hook).toBeInstanceOf(Function)
    })
  })

  describe('hooks', () => {
    it('should register and invoke hooks', () => {
      const handler = jest.fn()
      const plugin = {
        name: 'hooker',
        install: function (context) {
          context.hook('onRequest', handler)
        }
      }
      pluginSystem.register(plugin)
      pluginSystem.hook('onRequest', { url: '/test' })

      expect(handler).toHaveBeenCalledWith({ url: '/test' })
    })

    it('should support multiple handlers per hook', () => {
      const h1 = jest.fn()
      const h2 = jest.fn()
      const plugin = {
        name: 'multi',
        install: function (context) {
          context.hook('onError', h1)
          context.hook('onError', h2)
        }
      }
      pluginSystem.register(plugin)
      pluginSystem.hook('onError', new Error('test'))

      expect(h1).toHaveBeenCalled()
      expect(h2).toHaveBeenCalled()
    })

    it('should return results from hook handlers', () => {
      const plugin = {
        name: 'returner',
        install: function (context) {
          context.hook('onResponse', function () { return 'modified' })
        }
      }
      pluginSystem.register(plugin)
      const results = pluginSystem.hook('onResponse', {})

      expect(results).toEqual(['modified'])
    })

    it('should handle errors in hook handlers gracefully', () => {
      const plugin = {
        name: 'thrower',
        install: function (context) {
          context.hook('onStateChange', function () { throw new Error('oops') })
        }
      }
      pluginSystem.register(plugin)
      const results = pluginSystem.hook('onStateChange', {})

      expect(results).toEqual([undefined])
    })

    it('should throw on unknown hook name during registration', () => {
      const plugin = {
        name: 'bad-hook',
        install: function (context) {
          context.hook('unknownHook', function () {})
        }
      }

      expect(() => {
        pluginSystem.register(plugin)
      }).toThrow('Unknown hook: unknownHook')
    })

    it('should return empty array for unknown hook in hook()', () => {
      const results = pluginSystem.hook('nonExistent')
      expect(results).toEqual([])
    })
  })

  describe('getPlugin', () => {
    it('should return null for unregistered plugin', () => {
      expect(pluginSystem.getPlugin('nope')).toBeNull()
    })
  })

  describe('getAllPlugins', () => {
    it('should return all registered plugins', () => {
      const p1 = { name: 'a', install: jest.fn() }
      const p2 = { name: 'b', install: jest.fn() }
      pluginSystem.register(p1)
      pluginSystem.register(p2)

      expect(pluginSystem.getAllPlugins()).toEqual([p1, p2])
    })

    it('should return empty array when none registered', () => {
      expect(pluginSystem.getAllPlugins()).toEqual([])
    })
  })

  describe('getHookHandlers', () => {
    it('should return handlers for a hook', () => {
      const handler = jest.fn()
      const plugin = {
        name: 'h',
        install: function (context) {
          context.hook('onNavigate', handler)
        }
      }
      pluginSystem.register(plugin)

      expect(pluginSystem.getHookHandlers('onNavigate')).toEqual([handler])
    })

    it('should return empty array for unknown hook', () => {
      expect(pluginSystem.getHookHandlers('unknown')).toEqual([])
    })
  })

  describe('reset', () => {
    it('should clear all plugins and hooks', () => {
      const plugin = {
        name: 'resettable',
        install: function (context) {
          context.hook('onRequest', jest.fn())
        }
      }
      pluginSystem.register(plugin)
      pluginSystem.reset()

      expect(pluginSystem.getAllPlugins()).toEqual([])
      expect(pluginSystem.getHookHandlers('onRequest')).toEqual([])
    })
  })

  describe('SUPPORTED_HOOKS constant', () => {
    it('should include all expected hooks', () => {
      expect(SUPPORTED_HOOKS).toContain('onRequest')
      expect(SUPPORTED_HOOKS).toContain('onResponse')
      expect(SUPPORTED_HOOKS).toContain('onStateChange')
      expect(SUPPORTED_HOOKS).toContain('onNavigate')
      expect(SUPPORTED_HOOKS).toContain('onError')
    })
  })
})
