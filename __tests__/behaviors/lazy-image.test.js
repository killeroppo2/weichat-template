const lazyImage = require('../../miniprogram/behaviors/lazy-image')

describe('lazy-image behavior', () => {
  let observer

  beforeEach(() => {
    jest.clearAllMocks()
    observer = {
      relativeToViewport: jest.fn().mockReturnThis(),
      observe: jest.fn(),
      disconnect: jest.fn()
    }
    wx.createIntersectionObserver = jest.fn().mockReturnValue(observer)
  })

  it('should export behavior config', () => {
    expect(lazyImage).toBeDefined()
    expect(lazyImage.data).toBeDefined()
    expect(lazyImage.methods).toBeDefined()
  })

  describe('data', () => {
    it('should have imageLoaded false initially', () => {
      expect(lazyImage.data.imageLoaded).toBe(false)
    })

    it('should have imageError false initially', () => {
      expect(lazyImage.data.imageError).toBe(false)
    })
  })

  describe('lifetimes.attached', () => {
    function createContext() {
      const context = {
        setData: jest.fn(),
        _observer: null,
        ...lazyImage.methods
      }
      return context
    }

    it('should setup IntersectionObserver', () => {
      const context = createContext()
      lazyImage.lifetimes.attached.call(context)
      expect(wx.createIntersectionObserver).toHaveBeenCalledWith(context, { thresholds: [0] })
      expect(observer.relativeToViewport).toHaveBeenCalled()
      expect(observer.observe).toHaveBeenCalledWith('.lazy-image', expect.any(Function))
    })

    it('should set imageLoaded when element enters viewport', () => {
      const context = createContext()
      lazyImage.lifetimes.attached.call(context)

      // Get the observe callback
      const observeCallback = observer.observe.mock.calls[0][1]
      observeCallback({ intersectionRatio: 0.5 })
      expect(context.setData).toHaveBeenCalledWith({ imageLoaded: true })
    })

    it('should disconnect observer after triggering', () => {
      const context = createContext()
      lazyImage.lifetimes.attached.call(context)

      const observeCallback = observer.observe.mock.calls[0][1]
      observeCallback({ intersectionRatio: 0.5 })
      expect(observer.disconnect).toHaveBeenCalled()
    })

    it('should not trigger for zero intersection ratio', () => {
      const context = createContext()
      lazyImage.lifetimes.attached.call(context)

      const observeCallback = observer.observe.mock.calls[0][1]
      observeCallback({ intersectionRatio: 0 })
      expect(context.setData).not.toHaveBeenCalled()
    })
  })

  describe('lifetimes.detached', () => {
    it('should disconnect observer', () => {
      const context = {
        setData: jest.fn(),
        _observer: observer
      }
      lazyImage.methods._destroyObserver.call(context)
      expect(observer.disconnect).toHaveBeenCalled()
    })

    it('should handle null observer', () => {
      const context = {
        _observer: null
      }
      expect(() => lazyImage.methods._destroyObserver.call(context)).not.toThrow()
    })
  })

  describe('methods', () => {
    it('onImageLoad should set imageLoaded', () => {
      const context = { setData: jest.fn() }
      lazyImage.methods.onImageLoad.call(context)
      expect(context.setData).toHaveBeenCalledWith({ imageLoaded: true })
    })

    it('onImageError should set imageError', () => {
      const context = { setData: jest.fn() }
      lazyImage.methods.onImageError.call(context)
      expect(context.setData).toHaveBeenCalledWith({ imageError: true })
    })
  })
})
