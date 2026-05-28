const {
  track,
  trackPageView,
  trackPageLeave,
  trackEvent,
  trackTiming,
  trackError
} = require('../../miniprogram/utils/track')

jest.mock('../../miniprogram/utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
}))

const logger = require('../../miniprogram/utils/logger')

describe('utils/track', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('track', () => {
    it('should log event with payload', () => {
      track('test_event', { key: 'value' })
      expect(logger.info).toHaveBeenCalledWith('track:test_event', { key: 'value' })
    })

    it('should default to empty payload', () => {
      track('simple_event')
      expect(logger.info).toHaveBeenCalledWith('track:simple_event', {})
    })
  })

  describe('trackPageView', () => {
    it('should track page view event', () => {
      trackPageView('home')
      expect(logger.info).toHaveBeenCalledWith('track:page_view', expect.objectContaining({ page: 'home' }))
    })

    it('should include additional properties', () => {
      trackPageView('profile', { userId: '123' })
      expect(logger.info).toHaveBeenCalledWith(
        'track:page_view',
        expect.objectContaining({ page: 'profile', userId: '123' })
      )
    })
  })

  describe('trackPageLeave', () => {
    it('should track page leave with duration', () => {
      jest.useFakeTimers()
      trackPageView('test_page')
      jest.advanceTimersByTime(5000)
      trackPageLeave('test_page')

      var calls = logger.info.mock.calls
      var leaveCall = calls[calls.length - 1]
      expect(leaveCall[0]).toBe('track:page_leave')
      expect(leaveCall[1].page).toBe('test_page')
      expect(leaveCall[1].duration).toBeGreaterThanOrEqual(5000)
      jest.useRealTimers()
    })

    it('should return 0 duration if no matching page view', () => {
      trackPageLeave('unknown_page')
      var calls = logger.info.mock.calls
      var leaveCall = calls[calls.length - 1]
      expect(leaveCall[1].duration).toBe(0)
    })
  })

  describe('trackEvent', () => {
    it('should track structured event', () => {
      trackEvent('button', 'click', 'submit', 1)
      expect(logger.info).toHaveBeenCalledWith('track:event', {
        category: 'button',
        action: 'click',
        label: 'submit',
        value: 1
      })
    })

    it('should use defaults for optional fields', () => {
      trackEvent('nav', 'tap')
      expect(logger.info).toHaveBeenCalledWith('track:event', {
        category: 'nav',
        action: 'tap',
        label: '',
        value: null
      })
    })
  })

  describe('trackTiming', () => {
    it('should track timing event', () => {
      trackTiming('network', 'api_response', 230)
      expect(logger.info).toHaveBeenCalledWith('track:timing', {
        category: 'network',
        variable: 'api_response',
        duration: 230
      })
    })
  })

  describe('trackError', () => {
    it('should track Error objects', () => {
      var err = new Error('something failed')
      trackError(err, { page: 'home' })
      expect(logger.info).toHaveBeenCalledWith(
        'track:error',
        expect.objectContaining({
          message: 'something failed',
          page: 'home'
        })
      )
    })

    it('should track string errors', () => {
      trackError('string error')
      expect(logger.info).toHaveBeenCalledWith(
        'track:error',
        expect.objectContaining({ message: 'string error', stack: '' })
      )
    })
  })
})
