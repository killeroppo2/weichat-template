const { createPluginSystem } = require('../../miniprogram/core/plugin')
const { loggerPlugin } = require('../../miniprogram/plugins/logger-plugin')

describe('plugins/logger-plugin', () => {
  let pluginSystem

  beforeEach(() => {
    pluginSystem = createPluginSystem()
    // Reset the logger plugin logs
    if (loggerPlugin.clearLogs) {
      loggerPlugin.clearLogs()
    }
  })

  it('should have name "logger"', () => {
    expect(loggerPlugin.name).toBe('logger')
  })

  it('should have an install function', () => {
    expect(loggerPlugin.install).toBeInstanceOf(Function)
  })

  it('should register successfully', () => {
    pluginSystem.register(loggerPlugin)
    expect(pluginSystem.getPlugin('logger')).toBe(loggerPlugin)
  })

  it('should accept prefix option', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation()
    pluginSystem.register(loggerPlugin, { prefix: '[Test]' })

    pluginSystem.hook('onRequest', { url: '/api/test', method: 'GET' })
    expect(consoleSpy).toHaveBeenCalledWith('[Test]', 'GET', '/api/test')

    consoleSpy.mockRestore()
  })

  describe('onRequest hook', () => {
    beforeEach(() => {
      pluginSystem.register(loggerPlugin)
    })

    it('should log request details', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation()

      pluginSystem.hook('onRequest', { url: '/users', method: 'POST' })

      expect(consoleSpy).toHaveBeenCalledWith('[Logger]', 'POST', '/users')
      consoleSpy.mockRestore()
    })

    it('should store request in logs', () => {
      jest.spyOn(console, 'log').mockImplementation()

      pluginSystem.hook('onRequest', { url: '/items', method: 'GET' })

      const logs = loggerPlugin.getLogs()
      expect(logs.length).toBeGreaterThan(0)
      expect(logs[0].type).toBe('request')
      expect(logs[0].url).toBe('/items')
      expect(logs[0].method).toBe('GET')
      expect(logs[0].timestamp).toBeDefined()

      console.log.mockRestore()
    })
  })

  describe('onError hook', () => {
    beforeEach(() => {
      pluginSystem.register(loggerPlugin)
    })

    it('should log errors', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

      pluginSystem.hook('onError', new Error('test error'))

      expect(consoleSpy).toHaveBeenCalledWith('[Logger]', 'Error:', 'test error')
      consoleSpy.mockRestore()
    })

    it('should store errors in logs', () => {
      jest.spyOn(console, 'error').mockImplementation()

      pluginSystem.hook('onError', { message: 'network failure' })

      const logs = loggerPlugin.getLogs()
      const errorLog = logs.find(l => l.type === 'error')
      expect(errorLog).toBeDefined()
      expect(errorLog.message).toBe('network failure')

      console.error.mockRestore()
    })

    it('should handle string errors', () => {
      jest.spyOn(console, 'error').mockImplementation()

      pluginSystem.hook('onError', 'plain error string')

      const logs = loggerPlugin.getLogs()
      const errorLog = logs.find(l => l.type === 'error')
      expect(errorLog.message).toBe('plain error string')

      console.error.mockRestore()
    })
  })

  describe('getLogs / clearLogs', () => {
    beforeEach(() => {
      pluginSystem.register(loggerPlugin)
    })

    it('should return copy of logs', () => {
      jest.spyOn(console, 'log').mockImplementation()
      pluginSystem.hook('onRequest', { url: '/a', method: 'GET' })

      const logs = loggerPlugin.getLogs()
      expect(logs).toHaveLength(1)

      // Modifying returned array should not affect internal logs
      logs.push({ type: 'fake' })
      expect(loggerPlugin.getLogs()).toHaveLength(1)

      console.log.mockRestore()
    })

    it('should clear all logs', () => {
      jest.spyOn(console, 'log').mockImplementation()
      pluginSystem.hook('onRequest', { url: '/a', method: 'GET' })

      loggerPlugin.clearLogs()
      expect(loggerPlugin.getLogs()).toHaveLength(0)

      console.log.mockRestore()
    })
  })
})
