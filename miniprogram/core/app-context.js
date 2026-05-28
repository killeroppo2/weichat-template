/**
 * @file Application context singleton that holds the plugin registry
 * and provides centralized access to core systems.
 */

const { createPluginSystem } = require('./plugin')

let _context = null

function initAppContext(options) {
  if (_context) {
    return _context
  }

  var pluginSystem = createPluginSystem()

  _context = {
    plugins: pluginSystem,
    store: (options && options.store) || null,
    router: (options && options.router) || null,
    request: (options && options.request) || null,

    registerPlugin: function (plugin, pluginOptions) {
      pluginSystem.register(plugin, pluginOptions)
    },

    getPlugin: function (name) {
      return pluginSystem.getPlugin(name)
    }
  }

  return _context
}

function getAppContext() {
  if (!_context) {
    throw new Error('App context not initialized. Call initAppContext() first.')
  }
  return _context
}

function resetAppContext() {
  if (_context && _context.plugins) {
    _context.plugins.reset()
  }
  _context = null
}

module.exports = {
  initAppContext,
  getAppContext,
  resetAppContext
}
