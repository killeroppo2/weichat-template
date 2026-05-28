const { createOfflineQueue } = require('../../miniprogram/utils/offline-queue')

describe('offline-queue', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    wx.getStorageSync = jest.fn().mockReturnValue(undefined)
    wx.setStorageSync = jest.fn()
  })

  describe('createOfflineQueue', () => {
    it('should return queue API', () => {
      const queue = createOfflineQueue()
      expect(queue.enqueue).toBeInstanceOf(Function)
      expect(queue.flush).toBeInstanceOf(Function)
      expect(queue.getQueue).toBeInstanceOf(Function)
      expect(queue.clear).toBeInstanceOf(Function)
      expect(queue.size).toBeInstanceOf(Function)
    })

    it('should start with empty queue', () => {
      const queue = createOfflineQueue()
      expect(queue.size()).toBe(0)
      expect(queue.getQueue()).toEqual([])
    })

    it('should restore queue from storage', () => {
      wx.getStorageSync = jest.fn().mockReturnValue([
        { id: 'req_1', request: { url: '/test' }, timestamp: 1000, retryCount: 0 }
      ])
      const queue = createOfflineQueue()
      expect(queue.size()).toBe(1)
    })
  })

  describe('enqueue', () => {
    it('should add request to queue', () => {
      const queue = createOfflineQueue()
      const result = queue.enqueue({ url: '/api/test', method: 'POST' })
      expect(result).toBe(true)
      expect(queue.size()).toBe(1)
    })

    it('should persist to storage', () => {
      const queue = createOfflineQueue()
      queue.enqueue({ url: '/api/test' })
      expect(wx.setStorageSync).toHaveBeenCalled()
    })

    it('should reject when queue is full', () => {
      const queue = createOfflineQueue({ maxSize: 2 })
      queue.enqueue({ url: '/1' })
      queue.enqueue({ url: '/2' })
      const result = queue.enqueue({ url: '/3' })
      expect(result).toBe(false)
      expect(queue.size()).toBe(2)
    })

    it('should create item with id, timestamp, and retryCount', () => {
      const queue = createOfflineQueue()
      queue.enqueue({ url: '/test' })
      const items = queue.getQueue()
      expect(items[0].id).toBeDefined()
      expect(items[0].timestamp).toBeDefined()
      expect(items[0].retryCount).toBe(0)
      expect(items[0].request).toEqual({ url: '/test' })
    })
  })

  describe('flush', () => {
    it('should resolve empty when no executeFn', async () => {
      const queue = createOfflineQueue()
      queue.enqueue({ url: '/test' })
      const results = await queue.flush()
      expect(results).toEqual([])
    })

    it('should execute queued requests', async () => {
      const executeFn = jest.fn().mockResolvedValue({ status: 200 })
      const queue = createOfflineQueue({ executeFn })
      queue.enqueue({ url: '/test1' })
      queue.enqueue({ url: '/test2' })

      const results = await queue.flush()
      expect(results.length).toBe(2)
      expect(results[0].success).toBe(true)
      expect(results[1].success).toBe(true)
      expect(queue.size()).toBe(0)
    })

    it('should handle execution errors gracefully', async () => {
      const executeFn = jest.fn().mockRejectedValue(new Error('Network error'))
      const queue = createOfflineQueue({ executeFn })
      queue.enqueue({ url: '/test' })

      const results = await queue.flush()
      expect(results[0].success).toBe(false)
      expect(queue.size()).toBe(1) // still in queue
    })

    it('should not flush when already flushing', async () => {
      let resolveFirst
      const executeFn = jest.fn().mockImplementation(() => {
        return new Promise((resolve) => { resolveFirst = resolve })
      })
      const queue = createOfflineQueue({ executeFn })
      queue.enqueue({ url: '/test' })

      const flush1 = queue.flush()
      const flush2 = queue.flush()

      const result2 = await flush2
      expect(result2).toEqual([])

      resolveFirst({ ok: true })
      await flush1
    })

    it('should resolve empty when queue is empty', async () => {
      const executeFn = jest.fn()
      const queue = createOfflineQueue({ executeFn })
      const results = await queue.flush()
      expect(results).toEqual([])
      expect(executeFn).not.toHaveBeenCalled()
    })
  })

  describe('clear', () => {
    it('should empty the queue', () => {
      const queue = createOfflineQueue()
      queue.enqueue({ url: '/test' })
      queue.clear()
      expect(queue.size()).toBe(0)
    })

    it('should persist empty queue to storage', () => {
      const queue = createOfflineQueue()
      queue.enqueue({ url: '/test' })
      queue.clear()
      expect(wx.setStorageSync).toHaveBeenLastCalledWith('_offline_queue', [])
    })
  })

  describe('auto flush with network monitor', () => {
    it('should flush when network comes back', async () => {
      let statusCallback = null
      const networkMonitor = {
        onStatusChange: jest.fn((cb) => { statusCallback = cb }),
        isOnline: jest.fn().mockReturnValue(false)
      }
      const executeFn = jest.fn().mockResolvedValue({})
      const queue = createOfflineQueue({ networkMonitor, executeFn, autoFlush: true })
      queue.enqueue({ url: '/test' })

      // Simulate network recovery
      statusCallback({ isConnected: true })

      // flush is async, wait for it
      await new Promise(resolve => setTimeout(resolve, 0))
      expect(executeFn).toHaveBeenCalled()
    })

    it('should not auto flush when autoFlush is false', () => {
      let statusCallback = null
      const networkMonitor = {
        onStatusChange: jest.fn((cb) => { statusCallback = cb }),
        isOnline: jest.fn().mockReturnValue(false)
      }
      const executeFn = jest.fn().mockResolvedValue({})
      createOfflineQueue({ networkMonitor, executeFn, autoFlush: false })

      expect(networkMonitor.onStatusChange).not.toHaveBeenCalled()
    })
  })

  describe('custom storage key', () => {
    it('should use custom storage key', () => {
      const queue = createOfflineQueue({ storageKey: 'my_queue' })
      queue.enqueue({ url: '/test' })
      expect(wx.setStorageSync).toHaveBeenCalledWith('my_queue', expect.any(Array))
    })
  })
})
