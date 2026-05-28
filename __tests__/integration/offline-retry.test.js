/**
 * Integration test: Offline queue + network monitor + retry
 * Tests the offline/online flow exercising multiple modules together.
 * Only wx APIs are mocked.
 */
const { createNetworkMonitor } = require('../../miniprogram/utils/network-monitor')
const { createOfflineQueue } = require('../../miniprogram/utils/offline-queue')

describe('integration: offline retry', () => {
  var networkHandler

  beforeEach(() => {
    jest.clearAllMocks()
    networkHandler = null

    // Track the network status change handler
    wx.onNetworkStatusChange.mockImplementation(function (handler) {
      networkHandler = handler
    })

    wx.getNetworkType.mockImplementation(function (opts) {
      if (opts && opts.success) {
        opts.success({ networkType: 'wifi' })
      }
    })
  })

  it('full offline-retry flow: offline -> queue -> online -> flush -> success', async () => {
    var executedRequests = []
    var executeFn = function (request) {
      executedRequests.push(request)
      return Promise.resolve({ success: true, data: request })
    }

    // Create network monitor
    var monitor = createNetworkMonitor()
    expect(monitor.isOnline()).toBe(true)

    // Create offline queue connected to network monitor
    var queue = createOfflineQueue({
      networkMonitor: monitor,
      executeFn: executeFn,
      autoFlush: true
    })

    // Simulate network going offline
    networkHandler({ isConnected: false, networkType: 'none' })
    expect(monitor.isOnline()).toBe(false)

    // Queue requests while offline
    queue.enqueue({ url: '/api/orders', method: 'POST', data: { id: 1 } })
    queue.enqueue({ url: '/api/orders', method: 'POST', data: { id: 2 } })
    expect(queue.size()).toBe(2)

    // Network comes back online - should auto-flush
    networkHandler({ isConnected: true, networkType: 'wifi' })
    expect(monitor.isOnline()).toBe(true)

    // Wait for flush to complete (it is async)
    await new Promise(resolve => setTimeout(resolve, 0))

    // Verify requests were executed
    expect(executedRequests.length).toBe(2)
    expect(executedRequests[0].data.id).toBe(1)
    expect(executedRequests[1].data.id).toBe(2)
    expect(queue.size()).toBe(0)

    monitor.destroy()
  })

  it('requests remain queued while still offline', () => {
    var executeFn = jest.fn().mockResolvedValue({})
    var monitor = createNetworkMonitor()
    var queue = createOfflineQueue({
      networkMonitor: monitor,
      executeFn: executeFn,
      autoFlush: true
    })

    // Go offline
    networkHandler({ isConnected: false, networkType: 'none' })

    // Queue requests
    queue.enqueue({ url: '/api/data', method: 'GET' })
    queue.enqueue({ url: '/api/data2', method: 'GET' })

    // Requests should not have been executed
    expect(executeFn).not.toHaveBeenCalled()
    expect(queue.size()).toBe(2)

    monitor.destroy()
  })

  it('manual flush works when online', async () => {
    var executedRequests = []
    var executeFn = function (req) {
      executedRequests.push(req)
      return Promise.resolve({ ok: true })
    }

    var monitor = createNetworkMonitor()
    var queue = createOfflineQueue({
      networkMonitor: monitor,
      executeFn: executeFn,
      autoFlush: false
    })

    // Enqueue while "offline" (manually, without network change)
    queue.enqueue({ url: '/api/test', method: 'POST' })
    expect(queue.size()).toBe(1)

    // Manual flush
    var results = await queue.flush()
    expect(results.length).toBe(1)
    expect(results[0].success).toBe(true)
    expect(queue.size()).toBe(0)
    expect(executedRequests.length).toBe(1)

    monitor.destroy()
  })

  it('failed requests stay in queue after flush failure', async () => {
    var callCount = 0
    var executeFn = function () {
      callCount++
      return Promise.reject(new Error('network error'))
    }

    var monitor = createNetworkMonitor()
    var queue = createOfflineQueue({
      networkMonitor: monitor,
      executeFn: executeFn,
      autoFlush: false
    })

    queue.enqueue({ url: '/api/fail', method: 'POST' })
    var results = await queue.flush()

    expect(results[0].success).toBe(false)
    // Item stays in queue with incremented retry count
    expect(queue.size()).toBe(1)
    var items = queue.getQueue()
    expect(items[0].retryCount).toBe(1)

    monitor.destroy()
  })

  it('queue persists to storage for crash recovery', () => {
    var monitor = createNetworkMonitor()
    var queue = createOfflineQueue({
      networkMonitor: monitor,
      executeFn: function () { return Promise.resolve() },
      storageKey: '_test_queue'
    })

    queue.enqueue({ url: '/api/persist', method: 'POST' })

    // Verify storage was called
    expect(wx.setStorageSync).toHaveBeenCalledWith(
      '_test_queue',
      expect.arrayContaining([
        expect.objectContaining({
          request: { url: '/api/persist', method: 'POST' }
        })
      ])
    )

    monitor.destroy()
  })

  it('respects max queue size', () => {
    var monitor = createNetworkMonitor()
    var queue = createOfflineQueue({
      networkMonitor: monitor,
      executeFn: function () { return Promise.resolve() },
      maxSize: 2
    })

    expect(queue.enqueue({ id: 1 })).toBe(true)
    expect(queue.enqueue({ id: 2 })).toBe(true)
    expect(queue.enqueue({ id: 3 })).toBe(false)
    expect(queue.size()).toBe(2)

    monitor.destroy()
  })
})
