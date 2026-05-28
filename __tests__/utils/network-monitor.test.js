const { createNetworkMonitor } = require('../../miniprogram/utils/network-monitor')

describe('network-monitor', () => {
  let networkChangeCallback = null

  beforeEach(() => {
    jest.clearAllMocks()
    networkChangeCallback = null

    wx.getNetworkType = jest.fn().mockImplementation(function (opts) {
      if (opts && opts.success) {
        opts.success({ networkType: 'wifi' })
      }
    })

    wx.onNetworkStatusChange = jest.fn().mockImplementation(function (cb) {
      networkChangeCallback = cb
    })

    wx.offNetworkStatusChange = jest.fn()
  })

  describe('createNetworkMonitor', () => {
    it('should return monitor API', () => {
      const monitor = createNetworkMonitor()
      expect(monitor.isOnline).toBeInstanceOf(Function)
      expect(monitor.getNetworkType).toBeInstanceOf(Function)
      expect(monitor.onStatusChange).toBeInstanceOf(Function)
      expect(monitor.offStatusChange).toBeInstanceOf(Function)
      expect(monitor.destroy).toBeInstanceOf(Function)
    })

    it('should call getNetworkType on creation', () => {
      createNetworkMonitor()
      expect(wx.getNetworkType).toHaveBeenCalled()
    })

    it('should register onNetworkStatusChange', () => {
      createNetworkMonitor()
      expect(wx.onNetworkStatusChange).toHaveBeenCalled()
    })
  })

  describe('isOnline', () => {
    it('should return true when network is wifi', () => {
      const monitor = createNetworkMonitor()
      expect(monitor.isOnline()).toBe(true)
    })

    it('should return false when network is none', () => {
      wx.getNetworkType = jest.fn().mockImplementation(function (opts) {
        if (opts && opts.success) {
          opts.success({ networkType: 'none' })
        }
      })
      const monitor = createNetworkMonitor()
      expect(monitor.isOnline()).toBe(false)
    })
  })

  describe('getNetworkType', () => {
    it('should return current network type', () => {
      const monitor = createNetworkMonitor()
      expect(monitor.getNetworkType()).toBe('wifi')
    })
  })

  describe('status change', () => {
    it('should notify callbacks when status changes', () => {
      const monitor = createNetworkMonitor()
      const cb = jest.fn()
      monitor.onStatusChange(cb)

      // Simulate going offline
      networkChangeCallback({ networkType: 'none', isConnected: false })
      expect(cb).toHaveBeenCalledWith({ isConnected: false, networkType: 'none' })
    })

    it('should not notify if status did not change', () => {
      const monitor = createNetworkMonitor()
      const cb = jest.fn()
      monitor.onStatusChange(cb)

      // Still online, just different type
      networkChangeCallback({ networkType: '4g', isConnected: true })
      expect(cb).not.toHaveBeenCalled()
    })

    it('should notify when coming back online', () => {
      wx.getNetworkType = jest.fn().mockImplementation(function (opts) {
        if (opts && opts.success) {
          opts.success({ networkType: 'none' })
        }
      })
      const monitor = createNetworkMonitor()
      const cb = jest.fn()
      monitor.onStatusChange(cb)

      networkChangeCallback({ networkType: 'wifi', isConnected: true })
      expect(cb).toHaveBeenCalledWith({ isConnected: true, networkType: 'wifi' })
    })

    it('should handle callback errors gracefully', () => {
      const monitor = createNetworkMonitor()
      const badCb = jest.fn().mockImplementation(() => { throw new Error('oops') })
      monitor.onStatusChange(badCb)

      expect(() => {
        networkChangeCallback({ networkType: 'none', isConnected: false })
      }).not.toThrow()
    })
  })

  describe('offStatusChange', () => {
    it('should remove a callback', () => {
      const monitor = createNetworkMonitor()
      const cb = jest.fn()
      monitor.onStatusChange(cb)
      monitor.offStatusChange(cb)

      networkChangeCallback({ networkType: 'none', isConnected: false })
      expect(cb).not.toHaveBeenCalled()
    })
  })

  describe('destroy', () => {
    it('should clear all callbacks and unregister', () => {
      const monitor = createNetworkMonitor()
      const cb = jest.fn()
      monitor.onStatusChange(cb)

      monitor.destroy()
      expect(wx.offNetworkStatusChange).toHaveBeenCalled()
    })
  })

  describe('non-function callbacks ignored', () => {
    it('should ignore non-function in onStatusChange', () => {
      const monitor = createNetworkMonitor()
      expect(() => monitor.onStatusChange(null)).not.toThrow()
      expect(() => monitor.onStatusChange('string')).not.toThrow()
    })
  })
})
