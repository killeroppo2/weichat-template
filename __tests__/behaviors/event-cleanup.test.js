const eventCleanup = require('../../miniprogram/behaviors/event-cleanup')
const { createEventBus } = require('../../miniprogram/utils/event-bus')

describe('event-cleanup behavior', () => {
  it('should export behavior config', () => {
    expect(eventCleanup).toBeDefined()
    expect(eventCleanup.lifetimes).toBeDefined()
    expect(eventCleanup.methods).toBeDefined()
  })

  describe('lifetimes.attached', () => {
    it('should initialize _eventBindings array', () => {
      const context = {}
      eventCleanup.lifetimes.attached.call(context)
      expect(context._eventBindings).toEqual([])
    })
  })

  describe('methods.bindEvent', () => {
    it('should register handler on bus and track binding', () => {
      const bus = createEventBus()
      const context = { _eventBindings: [] }
      const handler = jest.fn()

      eventCleanup.methods.bindEvent.call(context, bus, 'test', handler)
      expect(context._eventBindings).toHaveLength(1)
      expect(bus.getListenerCount('test')).toBe(1)
    })

    it('should initialize _eventBindings if not present', () => {
      const bus = createEventBus()
      const context = {}
      const handler = jest.fn()

      eventCleanup.methods.bindEvent.call(context, bus, 'test', handler)
      expect(context._eventBindings).toHaveLength(1)
    })

    it('should track multiple bindings', () => {
      const bus = createEventBus()
      const context = { _eventBindings: [] }

      eventCleanup.methods.bindEvent.call(context, bus, 'event1', jest.fn())
      eventCleanup.methods.bindEvent.call(context, bus, 'event2', jest.fn())
      expect(context._eventBindings).toHaveLength(2)
    })
  })

  describe('methods.unbindAll', () => {
    it('should remove all registered handlers', () => {
      const bus = createEventBus()
      const handler1 = jest.fn()
      const handler2 = jest.fn()
      const context = { _eventBindings: [] }

      eventCleanup.methods.bindEvent.call(context, bus, 'event1', handler1)
      eventCleanup.methods.bindEvent.call(context, bus, 'event2', handler2)

      eventCleanup.methods.unbindAll.call(context)

      bus.emit('event1', 'data')
      bus.emit('event2', 'data')
      expect(handler1).not.toHaveBeenCalled()
      expect(handler2).not.toHaveBeenCalled()
      expect(context._eventBindings).toEqual([])
    })

    it('should handle missing _eventBindings', () => {
      const context = {}
      expect(() => eventCleanup.methods.unbindAll.call(context)).not.toThrow()
    })
  })

  describe('lifetimes.detached', () => {
    it('should call unbindAll', () => {
      const bus = createEventBus()
      const handler = jest.fn()
      const context = { _eventBindings: [], ...eventCleanup.methods }

      context.bindEvent.call(context, bus, 'test', handler)
      eventCleanup.lifetimes.detached.call(context)

      bus.emit('test')
      expect(handler).not.toHaveBeenCalled()
    })
  })
})
