const {
  createFunnel,
  createBatchQueue,
  setUserProperties,
  getUserProperties,
  resetUserProperties
} = require('../../miniprogram/utils/analytics')

describe('utils/analytics', () => {
  describe('createFunnel', () => {
    it('should create a funnel with name and steps', () => {
      var funnel = createFunnel('checkout', ['cart', 'address', 'payment', 'confirm'])
      expect(funnel).toBeDefined()
      expect(funnel.step).toBeInstanceOf(Function)
      expect(funnel.complete).toBeInstanceOf(Function)
      expect(funnel.getProgress).toBeInstanceOf(Function)
      expect(funnel.getDropoff).toBeInstanceOf(Function)
    })

    it('should throw without name', () => {
      expect(() => createFunnel('', ['a', 'b'])).toThrow()
    })

    it('should throw without steps', () => {
      expect(() => createFunnel('test', [])).toThrow()
    })

    it('should track step completion', () => {
      var funnel = createFunnel('signup', ['email', 'password', 'verify'])
      expect(funnel.step('email')).toBe(true)
      var progress = funnel.getProgress()
      expect(progress.completedSteps).toBe(1)
      expect(progress.totalSteps).toBe(3)
      expect(progress.percentage).toBe(33)
    })

    it('should reject invalid step names', () => {
      var funnel = createFunnel('test', ['a', 'b'])
      expect(funnel.step('invalid')).toBe(false)
    })

    it('should report progress correctly', () => {
      var funnel = createFunnel('test', ['step1', 'step2', 'step3'])
      funnel.step('step1')
      funnel.step('step2')
      var progress = funnel.getProgress()
      expect(progress.name).toBe('test')
      expect(progress.completedSteps).toBe(2)
      expect(progress.percentage).toBe(67)
      expect(progress.currentStep).toBe('step3')
    })

    it('should report full completion', () => {
      var funnel = createFunnel('test', ['a', 'b'])
      funnel.step('a')
      funnel.step('b')
      var progress = funnel.getProgress()
      expect(progress.percentage).toBe(100)
      expect(progress.currentStep).toBe(null)
    })

    it('should report dropoff information', () => {
      var funnel = createFunnel('test', ['a', 'b', 'c'])
      funnel.step('a')
      var dropoff = funnel.getDropoff()
      expect(dropoff.dropoffStep).toBe('b')
      expect(dropoff.isComplete).toBe(false)
    })

    it('complete marks last step', () => {
      var funnel = createFunnel('test', ['a', 'b'])
      funnel.step('a')
      funnel.complete()
      var dropoff = funnel.getDropoff()
      expect(dropoff.isComplete).toBe(true)
    })
  })

  describe('createBatchQueue', () => {
    beforeEach(() => {
      jest.useFakeTimers()
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    it('should push events to queue', () => {
      var bq = createBatchQueue({ flushInterval: 0 })
      bq.push({ name: 'click' })
      expect(bq.size()).toBe(1)
      bq.destroy()
    })

    it('should auto-flush when max size reached', () => {
      var flushed = []
      var bq = createBatchQueue({
        maxSize: 3,
        flushInterval: 0,
        onFlush: function (events) { flushed = events }
      })
      bq.push('a')
      bq.push('b')
      bq.push('c')
      expect(flushed.length).toBe(3)
      expect(bq.size()).toBe(0)
      bq.destroy()
    })

    it('should flush on interval', () => {
      var flushed = null
      var bq = createBatchQueue({
        maxSize: 100,
        flushInterval: 5000,
        onFlush: function (events) { flushed = events }
      })
      bq.push('event1')
      bq.push('event2')
      jest.advanceTimersByTime(5000)
      expect(flushed).not.toBeNull()
      expect(flushed.length).toBe(2)
      bq.destroy()
    })

    it('should not flush on interval if empty', () => {
      var flushCount = 0
      var bq = createBatchQueue({
        flushInterval: 1000,
        onFlush: function () { flushCount++ }
      })
      jest.advanceTimersByTime(3000)
      expect(flushCount).toBe(0)
      bq.destroy()
    })

    it('flush returns events', () => {
      var bq = createBatchQueue({ flushInterval: 0 })
      bq.push('x')
      bq.push('y')
      var result = bq.flush()
      expect(result.length).toBe(2)
      expect(result[0].event).toBe('x')
      expect(bq.size()).toBe(0)
      bq.destroy()
    })

    it('flush returns empty array if nothing queued', () => {
      var bq = createBatchQueue({ flushInterval: 0 })
      expect(bq.flush()).toEqual([])
      bq.destroy()
    })

    it('destroy clears timer and queue', () => {
      var bq = createBatchQueue({ flushInterval: 1000 })
      bq.push('event')
      bq.destroy()
      expect(bq.size()).toBe(0)
    })
  })

  describe('user properties', () => {
    beforeEach(() => {
      resetUserProperties()
    })

    it('should set user properties', () => {
      setUserProperties({ userId: '123', plan: 'pro' })
      expect(getUserProperties()).toEqual({ userId: '123', plan: 'pro' })
    })

    it('should merge properties', () => {
      setUserProperties({ a: 1 })
      setUserProperties({ b: 2 })
      expect(getUserProperties()).toEqual({ a: 1, b: 2 })
    })

    it('should override existing properties', () => {
      setUserProperties({ a: 1 })
      setUserProperties({ a: 2 })
      expect(getUserProperties()).toEqual({ a: 2 })
    })

    it('should return a copy', () => {
      setUserProperties({ key: 'val' })
      var props = getUserProperties()
      props.key = 'modified'
      expect(getUserProperties().key).toBe('val')
    })

    it('should ignore non-object input', () => {
      setUserProperties(null)
      setUserProperties('string')
      expect(getUserProperties()).toEqual({})
    })

    it('should reset properties', () => {
      setUserProperties({ key: 'val' })
      resetUserProperties()
      expect(getUserProperties()).toEqual({})
    })
  })
})
