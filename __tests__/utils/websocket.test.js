const { createWebSocket } = require('../../miniprogram/utils/websocket')
const { WS_STATE, WS_EVENT } = require('../../miniprogram/constants/ws')

describe('utils/websocket', () => {
  var mockSocketTask

  beforeEach(() => {
    jest.useFakeTimers()
    jest.clearAllMocks()
    mockSocketTask = null
    wx.connectSocket.mockImplementation(function () {
      var handlers = {}
      mockSocketTask = {
        onOpen: function (cb) { handlers.open = cb },
        onMessage: function (cb) { handlers.message = cb },
        onError: function (cb) { handlers.error = cb },
        onClose: function (cb) { handlers.close = cb },
        send: jest.fn(),
        close: jest.fn(),
        _handlers: handlers,
        _triggerOpen: function () { if (handlers.open) handlers.open() },
        _triggerMessage: function (data) { if (handlers.message) handlers.message({ data: data }) },
        _triggerError: function (err) { if (handlers.error) handlers.error(err) },
        _triggerClose: function (res) { if (handlers.close) handlers.close(res || {}) }
      }
      return mockSocketTask
    })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  describe('connection lifecycle', () => {
    it('should start in disconnected state', () => {
      var ws = createWebSocket({ url: 'wss://example.com' })
      expect(ws.getState()).toBe(WS_STATE.DISCONNECTED)
    })

    it('should transition to connecting then connected', () => {
      var states = []
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      ws.on(WS_EVENT.STATE_CHANGE, function (data) { states.push(data.to) })
      ws.connect()
      expect(ws.getState()).toBe(WS_STATE.CONNECTING)
      mockSocketTask._triggerOpen()
      expect(ws.getState()).toBe(WS_STATE.CONNECTED)
      expect(states).toEqual([WS_STATE.CONNECTING, WS_STATE.CONNECTED])
    })

    it('should transition to disconnected on close', () => {
      var ws = createWebSocket({ url: 'wss://example.com', reconnect: false, heartbeatInterval: 0 })
      ws.connect()
      mockSocketTask._triggerOpen()
      // Intentional disconnect
      ws.disconnect()
      expect(ws.getState()).toBe(WS_STATE.DISCONNECTED)
    })

    it('should not connect if already connected', () => {
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      ws.connect()
      mockSocketTask._triggerOpen()
      var callsBefore = wx.connectSocket.mock.calls.length
      ws.connect() // Should be a no-op
      expect(wx.connectSocket.mock.calls.length).toBe(callsBefore)
    })

    it('should emit open event', () => {
      var opened = false
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      ws.on(WS_EVENT.OPEN, function () { opened = true })
      ws.connect()
      mockSocketTask._triggerOpen()
      expect(opened).toBe(true)
    })

    it('should emit close event', () => {
      var closed = false
      var ws = createWebSocket({ url: 'wss://example.com', reconnect: false, heartbeatInterval: 0 })
      ws.on(WS_EVENT.CLOSE, function () { closed = true })
      ws.connect()
      mockSocketTask._triggerOpen()
      ws.disconnect()
      mockSocketTask._triggerClose()
      expect(closed).toBe(true)
    })

    it('should emit error event', () => {
      var errorData = null
      var ws = createWebSocket({ url: 'wss://example.com', reconnect: false, heartbeatInterval: 0 })
      ws.on(WS_EVENT.ERROR, function (err) { errorData = err })
      ws.connect()
      mockSocketTask._triggerError({ errMsg: 'connection failed' })
      expect(errorData).toEqual({ errMsg: 'connection failed' })
    })
  })

  describe('messaging', () => {
    it('should send string messages when connected', () => {
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      ws.connect()
      mockSocketTask._triggerOpen()
      ws.send('hello')
      expect(mockSocketTask.send).toHaveBeenCalledWith({ data: 'hello' })
    })

    it('should JSON stringify object messages', () => {
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      ws.connect()
      mockSocketTask._triggerOpen()
      ws.send({ type: 'chat', text: 'hi' })
      expect(mockSocketTask.send).toHaveBeenCalledWith({ data: '{"type":"chat","text":"hi"}' })
    })

    it('should receive messages', () => {
      var received = null
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      ws.on(WS_EVENT.MESSAGE, function (data) { received = data })
      ws.connect()
      mockSocketTask._triggerOpen()
      mockSocketTask._triggerMessage('world')
      expect(received).toBe('world')
    })

    it('should queue messages when not connected', () => {
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      ws.send('queued1')
      ws.send('queued2')
      ws.connect()
      mockSocketTask._triggerOpen()
      expect(mockSocketTask.send).toHaveBeenCalledWith({ data: 'queued1' })
      expect(mockSocketTask.send).toHaveBeenCalledWith({ data: 'queued2' })
    })
  })

  describe('reconnect', () => {
    it('should auto-reconnect on unexpected close', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        reconnect: true,
        reconnectInterval: 1000,
        reconnectMax: 3,
        heartbeatInterval: 0
      })
      ws.connect()
      var callsAfterConnect = wx.connectSocket.mock.calls.length
      mockSocketTask._triggerOpen()

      // Simulate unexpected close
      mockSocketTask._triggerClose({})
      expect(ws.getState()).toBe(WS_STATE.RECONNECTING)

      // Wait for reconnect timer (exponential: 1000 * 2^0 = 1000)
      jest.advanceTimersByTime(1000)
      expect(wx.connectSocket.mock.calls.length).toBe(callsAfterConnect + 1)
    })

    it('should use exponential backoff', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        reconnect: true,
        reconnectInterval: 100,
        reconnectMax: 5,
        heartbeatInterval: 0
      })
      ws.connect()
      var callsAfterConnect = wx.connectSocket.mock.calls.length
      mockSocketTask._triggerOpen()
      mockSocketTask._triggerClose({})

      // First reconnect: 100ms
      jest.advanceTimersByTime(100)
      expect(wx.connectSocket.mock.calls.length).toBe(callsAfterConnect + 1)

      // Simulate failure
      mockSocketTask._triggerClose({})
      // Second reconnect: 200ms
      jest.advanceTimersByTime(200)
      expect(wx.connectSocket.mock.calls.length).toBe(callsAfterConnect + 2)
    })

    it('should stop after max reconnect attempts', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        reconnect: true,
        reconnectInterval: 100,
        reconnectMax: 2,
        heartbeatInterval: 0
      })
      ws.connect()
      mockSocketTask._triggerOpen()

      // First unexpected close
      mockSocketTask._triggerClose({})
      jest.advanceTimersByTime(100)
      // Reconnect attempt 1
      mockSocketTask._triggerClose({})
      jest.advanceTimersByTime(200)
      // Reconnect attempt 2
      mockSocketTask._triggerClose({})
      // Should give up
      expect(ws.getState()).toBe(WS_STATE.DISCONNECTED)
    })

    it('should emit reconnect event', () => {
      var reconnectData = null
      var ws = createWebSocket({
        url: 'wss://example.com',
        reconnect: true,
        reconnectInterval: 100,
        reconnectMax: 3,
        heartbeatInterval: 0
      })
      ws.on(WS_EVENT.RECONNECT, function (data) { reconnectData = data })
      ws.connect()
      mockSocketTask._triggerOpen()
      mockSocketTask._triggerClose({})
      jest.advanceTimersByTime(100)
      expect(reconnectData).toEqual({ attempt: 1 })
    })

    it('should not reconnect if reconnect is disabled', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        reconnect: false,
        heartbeatInterval: 0
      })
      ws.connect()
      mockSocketTask._triggerOpen()
      mockSocketTask._triggerClose({})
      expect(ws.getState()).toBe(WS_STATE.DISCONNECTED)
    })

    it('should reset attempts on successful connection', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        reconnect: true,
        reconnectInterval: 100,
        reconnectMax: 2,
        heartbeatInterval: 0
      })
      ws.connect()
      var callsAfterConnect = wx.connectSocket.mock.calls.length
      mockSocketTask._triggerOpen()
      mockSocketTask._triggerClose({})
      jest.advanceTimersByTime(100)
      // Successfully reconnected
      mockSocketTask._triggerOpen()
      // Disconnect again - should start attempts from 0
      mockSocketTask._triggerClose({})
      jest.advanceTimersByTime(100)
      expect(wx.connectSocket.mock.calls.length).toBe(callsAfterConnect + 2)
    })
  })

  describe('heartbeat', () => {
    it('should send heartbeat at interval', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        heartbeatInterval: 5000,
        heartbeatMessage: 'ping',
        reconnect: false
      })
      ws.connect()
      mockSocketTask._triggerOpen()

      jest.advanceTimersByTime(5000)
      expect(mockSocketTask.send).toHaveBeenCalledWith({ data: 'ping' })
    })

    it('should reconnect if no pong received', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        heartbeatInterval: 5000,
        heartbeatTimeout: 2000,
        reconnect: true,
        reconnectInterval: 100,
        reconnectMax: 3
      })
      ws.connect()
      mockSocketTask._triggerOpen()

      // Trigger heartbeat
      jest.advanceTimersByTime(5000)
      // No pong, timeout fires
      jest.advanceTimersByTime(2000)
      // Should close and try reconnect
      expect(ws.getState()).toBe(WS_STATE.RECONNECTING)
    })

    it('should reset heartbeat timeout on message received', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        heartbeatInterval: 5000,
        heartbeatTimeout: 2000,
        reconnect: false
      })
      ws.connect()
      mockSocketTask._triggerOpen()

      jest.advanceTimersByTime(5000)
      // Receive pong within timeout
      mockSocketTask._triggerMessage('pong')
      jest.advanceTimersByTime(2000)
      // Should still be connected
      expect(ws.getState()).toBe(WS_STATE.CONNECTED)
    })

    it('should NOT reset heartbeat timeout on non-pong messages', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        heartbeatInterval: 5000,
        heartbeatTimeout: 2000,
        reconnect: true,
        reconnectInterval: 100,
        reconnectMax: 3
      })
      ws.connect()
      mockSocketTask._triggerOpen()

      // Trigger heartbeat
      jest.advanceTimersByTime(5000)
      // Receive a data message that is NOT a pong
      mockSocketTask._triggerMessage('some data message')
      // Timeout should still fire
      jest.advanceTimersByTime(2000)
      expect(ws.getState()).toBe(WS_STATE.RECONNECTING)
    })

    it('should reset heartbeat timeout on custom heartbeatResponse', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        heartbeatInterval: 5000,
        heartbeatTimeout: 2000,
        heartbeatResponse: 'alive',
        reconnect: false
      })
      ws.connect()
      mockSocketTask._triggerOpen()

      jest.advanceTimersByTime(5000)
      // Receive custom pong response
      mockSocketTask._triggerMessage('alive')
      jest.advanceTimersByTime(2000)
      // Should still be connected
      expect(ws.getState()).toBe(WS_STATE.CONNECTED)
    })
  })

  describe('event handlers', () => {
    it('should register and unregister handlers', () => {
      var count = 0
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      var handler = function () { count++ }
      ws.on(WS_EVENT.MESSAGE, handler)
      ws.connect()
      mockSocketTask._triggerOpen()
      mockSocketTask._triggerMessage('test')
      expect(count).toBe(1)
      ws.off(WS_EVENT.MESSAGE, handler)
      mockSocketTask._triggerMessage('test2')
      expect(count).toBe(1)
    })

    it('should remove all handlers for an event if no handler specified', () => {
      var count = 0
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      ws.on(WS_EVENT.MESSAGE, function () { count++ })
      ws.on(WS_EVENT.MESSAGE, function () { count++ })
      ws.connect()
      mockSocketTask._triggerOpen()
      mockSocketTask._triggerMessage('test')
      expect(count).toBe(2)
      ws.off(WS_EVENT.MESSAGE)
      mockSocketTask._triggerMessage('test2')
      expect(count).toBe(2)
    })

    it('should ignore non-function handlers', () => {
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      ws.on(WS_EVENT.MESSAGE, 'not a function')
      ws.connect()
      mockSocketTask._triggerOpen()
      expect(() => mockSocketTask._triggerMessage('test')).not.toThrow()
    })
  })

  describe('destroy', () => {
    it('should clean up everything', () => {
      var ws = createWebSocket({ url: 'wss://example.com', heartbeatInterval: 0 })
      ws.connect()
      mockSocketTask._triggerOpen()
      ws.send('test')
      ws.destroy()
      expect(ws.getState()).toBe(WS_STATE.DISCONNECTED)
    })

    it('should not reconnect after destroy', () => {
      var ws = createWebSocket({
        url: 'wss://example.com',
        reconnect: true,
        reconnectInterval: 100,
        heartbeatInterval: 0
      })
      ws.connect()
      var callsAfterConnect = wx.connectSocket.mock.calls.length
      mockSocketTask._triggerOpen()
      ws.destroy()
      jest.advanceTimersByTime(10000)
      expect(wx.connectSocket.mock.calls.length).toBe(callsAfterConnect)
    })
  })
})
