/**
 * @file Plugin system for extensible app architecture.
 * Plugins can hook into request, response, state changes, navigation, and error handling.
 */

const SUPPORTED_HOOKS = ['onRequest', 'onResponse', 'onStateChange', 'onNavigate', 'onError']

function createPluginSystem() {
  const plugins = []
  const hooks = {}

  SUPPORTED_HOOKS.forEach(function (name) {
    hooks[name] = []
  })

  function register(plugin, options) {
    if (!plugin || !plugin.name) {
      throw new Error('Plugin must have a name property')
    }

    if (!plugin.install || typeof plugin.install !== 'function') {
      throw new Error('Plugin must have an install function')
    }

    var existing = plugins.find(function (p) { return p.name === plugin.name })
    if (existing) {
      throw new Error('Plugin "' + plugin.name + '" is already registered')
    }

    var context = {
      hook: function (hookName, handler) {
        if (!hooks[hookName]) {
          throw new Error('Unknown hook: ' + hookName + '. Supported: ' + SUPPORTED_HOOKS.join(', '))
        }
        hooks[hookName].push(handler)
      }
    }

    plugin.install(context, options || {})
    plugins.push({ name: plugin.name, instance: plugin })
  }

  function getPlugin(name) {
    var found = plugins.find(function (p) { return p.name === name })
    return found ? found.instance : null
  }

  function getAllPlugins() {
    return plugins.map(function (p) { return p.instance })
  }

  function hook(hookName) {
    var args = Array.prototype.slice.call(arguments, 1)

    if (!hooks[hookName]) {
      return []
    }

    var results = []
    hooks[hookName].forEach(function (handler) {
      try {
        results.push(handler.apply(null, args))
      } catch (_e) {
        results.push(undefined)
      }
    })
    return results
  }

  function getHookHandlers(hookName) {
    return hooks[hookName] || []
  }

  function reset() {
    plugins.length = 0
    SUPPORTED_HOOKS.forEach(function (name) {
      hooks[name] = []
    })
  }

  return {
    register,
    getPlugin,
    getAllPlugins,
    hook,
    getHookHandlers,
    reset,
    SUPPORTED_HOOKS
  }
}

module.exports = {
  createPluginSystem,
  SUPPORTED_HOOKS
}
