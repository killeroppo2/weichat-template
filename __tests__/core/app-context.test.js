const { initAppContext, getAppContext, resetAppContext } = require('../../miniprogram/core/app-context')

describe('core/app-context', () => {
  afterEach(() => {
    resetAppContext()
  })

  describe('initAppContext', () => {
    it('should create and return the app context', () => {
      const ctx = initAppContext()

      expect(ctx).toBeDefined()
      expect(ctx.plugins).toBeDefined()
      expect(ctx.registerPlugin).toBeInstanceOf(Function)
      expect(ctx.getPlugin).toBeInstanceOf(Function)
    })

    it('should accept options with store, router, request', () => {
      const store = { getState: jest.fn() }
      const router = { navigateTo: jest.fn() }
      const request = jest.fn()

      const ctx = initAppContext({ store, router, request })

      expect(ctx.store).toBe(store)
      expect(ctx.router).toBe(router)
      expect(ctx.request).toBe(request)
    })

    it('should return the same context on subsequent calls', () => {
      const ctx1 = initAppContext()
      const ctx2 = initAppContext()

      expect(ctx1).toBe(ctx2)
    })

    it('should default store/router/request to null', () => {
      const ctx = initAppContext()

      expect(ctx.store).toBeNull()
      expect(ctx.router).toBeNull()
      expect(ctx.request).toBeNull()
    })
  })

  describe('getAppContext', () => {
    it('should throw if not initialized', () => {
      expect(() => {
        getAppContext()
      }).toThrow('App context not initialized')
    })

    it('should return context after initialization', () => {
      initAppContext()
      const ctx = getAppContext()

      expect(ctx).toBeDefined()
      expect(ctx.plugins).toBeDefined()
    })
  })

  describe('registerPlugin', () => {
    it('should register a plugin via context', () => {
      const ctx = initAppContext()
      const plugin = { name: 'test', install: jest.fn() }

      ctx.registerPlugin(plugin, { debug: true })

      expect(plugin.install).toHaveBeenCalled()
      expect(ctx.getPlugin('test')).toBe(plugin)
    })
  })

  describe('resetAppContext', () => {
    it('should reset the singleton', () => {
      initAppContext()
      resetAppContext()

      expect(() => {
        getAppContext()
      }).toThrow('App context not initialized')
    })

    it('should allow re-initialization after reset', () => {
      const ctx1 = initAppContext({ store: 'a' })
      resetAppContext()
      const ctx2 = initAppContext({ store: 'b' })

      expect(ctx2.store).toBe('b')
      expect(ctx1).not.toBe(ctx2)
    })

    it('should not throw if called before init', () => {
      expect(() => {
        resetAppContext()
      }).not.toThrow()
    })
  })
})
