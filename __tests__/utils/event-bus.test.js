const { createEventBus } = require('../../miniprogram/utils/event-bus')

describe('event-bus', () => {
  let bus

  beforeEach(() => {
    bus = createEventBus()
    jest.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    console.warn.mockRestore()
  })

  describe('createEventBus', () => {
    it('should return event bus API', () => {
      expect(bus.on).toBeInstanceOf(Function)
      expect(bus.once).toBeInstanceOf(Function)
      expect(bus.off).toBeInstanceOf(Function)
      expect(bus.emit).toBeInstanceOf(Function)
      expect(bus.offAll).toBeInstanceOf(Function)
      expect(bus.clear).toBeInstanceOf(Function)
      expect(bus.getListenerCount).toBeInstanceOf(Function)
      expect(bus.getHistory).toBeInstanceOf(Function)
    })
  })

  describe('on/emit', () => {
    it('should call handler when event is emitted', () => {
      const handler = jest.fn()
      bus.on('test', handler)
      bus.emit('test', 'arg1', 'arg2')
      expect(handler).toHaveBeenCalledWith('arg1', 'arg2')
    })

    it('should support multiple handlers', () => {
      const h1 = jest.fn()
      const h2 = jest.fn()
      bus.on('test', h1)
      bus.on('test', h2)
      bus.emit('test')
      expect(h1).toHaveBeenCalled()
      expect(h2).toHaveBeenCalled()
    })

    it('should not call handler for different events', () => {
      const handler = jest.fn()
      bus.on('a', handler)
      bus.emit('b')
      expect(handler).not.toHaveBeenCalled()
    })

    it('should ignore non-function handlers', () => {
      expect(() => bus.on('test', null)).not.toThrow()
      expect(() => bus.on('test', 'string')).not.toThrow()
      expect(bus.getListenerCount('test')).toBe(0)
    })

    it('should handle handler errors gracefully', () => {
      const badHandler = jest.fn().mockImplementation(() => { throw new Error('oops') })
      const goodHandler = jest.fn()
      bus.on('test', badHandler)
      bus.on('test', goodHandler)

      expect(() => bus.emit('test')).not.toThrow()
      expect(goodHandler).toHaveBeenCalled()
    })
  })

  describe('once', () => {
    it('should call handler only once', () => {
      const handler = jest.fn()
      bus.once('test', handler)
      bus.emit('test')
      bus.emit('test')
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('should pass arguments to handler', () => {
      const handler = jest.fn()
      bus.once('test', handler)
      bus.emit('test', 'data')
      expect(handler).toHaveBeenCalledWith('data')
    })

    it('should ignore non-function handlers', () => {
      expect(() => bus.once('test', null)).not.toThrow()
    })
  })

  describe('off', () => {
    it('should remove specific handler', () => {
      const handler = jest.fn()
      bus.on('test', handler)
      bus.off('test', handler)
      bus.emit('test')
      expect(handler).not.toHaveBeenCalled()
    })

    it('should remove all handlers for event if no handler specified', () => {
      const h1 = jest.fn()
      const h2 = jest.fn()
      bus.on('test', h1)
      bus.on('test', h2)
      bus.off('test')
      bus.emit('test')
      expect(h1).not.toHaveBeenCalled()
      expect(h2).not.toHaveBeenCalled()
    })

    it('should handle removing non-existent event', () => {
      expect(() => bus.off('nonexistent', jest.fn())).not.toThrow()
    })

    it('should remove once handler by original function', () => {
      const handler = jest.fn()
      bus.once('test', handler)
      bus.off('test', handler)
      bus.emit('test')
      expect(handler).not.toHaveBeenCalled()
    })
  })

  describe('wildcard (*)', () => {
    it('should receive all events', () => {
      const handler = jest.fn()
      bus.on('*', handler)
      bus.emit('event1', 'data1')
      bus.emit('event2', 'data2')
      expect(handler).toHaveBeenCalledTimes(2)
      expect(handler).toHaveBeenCalledWith('event1', 'data1')
      expect(handler).toHaveBeenCalledWith('event2', 'data2')
    })
  })

  describe('offAll', () => {
    it('should remove all listeners for a specific event', () => {
      bus.on('a', jest.fn())
      bus.on('b', jest.fn())
      bus.offAll('a')
      expect(bus.getListenerCount('a')).toBe(0)
      expect(bus.getListenerCount('b')).toBe(1)
    })

    it('should remove all listeners for all events if no event specified', () => {
      bus.on('a', jest.fn())
      bus.on('b', jest.fn())
      bus.offAll()
      expect(bus.getListenerCount()).toBe(0)
    })
  })

  describe('clear', () => {
    it('should clear all listeners and history', () => {
      bus.on('test', jest.fn())
      bus.emit('test')
      bus.clear()
      expect(bus.getListenerCount()).toBe(0)
      expect(bus.getHistory()).toEqual([])
    })
  })

  describe('getListenerCount', () => {
    it('should return count for specific event', () => {
      bus.on('test', jest.fn())
      bus.on('test', jest.fn())
      expect(bus.getListenerCount('test')).toBe(2)
    })

    it('should return total count if no event specified', () => {
      bus.on('a', jest.fn())
      bus.on('b', jest.fn())
      bus.on('b', jest.fn())
      expect(bus.getListenerCount()).toBe(3)
    })

    it('should return 0 for unknown event', () => {
      expect(bus.getListenerCount('unknown')).toBe(0)
    })
  })

  describe('event history', () => {
    it('should store emitted events', () => {
      bus.emit('event1', 'data1')
      bus.emit('event2', 'data2')
      const history = bus.getHistory()
      expect(history).toHaveLength(2)
      expect(history[0].event).toBe('event1')
      expect(history[0].args).toEqual(['data1'])
      expect(history[1].event).toBe('event2')
    })

    it('should limit history size', () => {
      const smallBus = createEventBus({ historySize: 3 })
      for (let i = 0; i < 5; i++) {
        smallBus.emit('event' + i)
      }
      const history = smallBus.getHistory()
      expect(history).toHaveLength(3)
      expect(history[0].event).toBe('event2')
    })

    it('should include timestamp in history', () => {
      bus.emit('test')
      const history = bus.getHistory()
      expect(history[0].timestamp).toBeDefined()
      expect(typeof history[0].timestamp).toBe('number')
    })
  })

  describe('memory leak warning', () => {
    it('should warn when too many listeners on one event', () => {
      for (let i = 0; i < 11; i++) {
        bus.on('crowded', jest.fn())
      }
      expect(console.warn).toHaveBeenCalled()
    })

    it('should not warn for wildcard listeners', () => {
      for (let i = 0; i < 12; i++) {
        bus.on('*', jest.fn())
      }
      expect(console.warn).not.toHaveBeenCalled()
    })
  })
})
