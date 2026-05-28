describe('platform/adapters', () => {
  describe('abstract', () => {
    let abstract

    beforeEach(() => {
      jest.resetModules()
      abstract = require('../../miniprogram/platform/abstract')
    })

    it('should export PLATFORM_METHODS array', () => {
      expect(Array.isArray(abstract.PLATFORM_METHODS)).toBe(true)
      expect(abstract.PLATFORM_METHODS).toContain('request')
      expect(abstract.PLATFORM_METHODS).toContain('getStorage')
      expect(abstract.PLATFORM_METHODS).toContain('navigateTo')
      expect(abstract.PLATFORM_METHODS).toContain('login')
      expect(abstract.PLATFORM_METHODS).toContain('getSystemInfo')
    })

    it('should create adapter with platform name', () => {
      var adapter = abstract.createAbstractAdapter('test')
      expect(adapter.platform).toBe('test')
    })

    it('should create adapter with all methods throwing', () => {
      var adapter = abstract.createAbstractAdapter('test')
      abstract.PLATFORM_METHODS.forEach(function (method) {
        expect(function () {
          adapter[method]()
        }).toThrow('test adapter: ' + method + ' not implemented')
      })
    })
  })

  describe('alipay adapter', () => {
    let alipayAdapter

    beforeEach(() => {
      jest.resetModules()
      alipayAdapter = require('../../miniprogram/platform/adapters/alipay')
    })

    it('should have platform set to alipay', () => {
      expect(alipayAdapter.platform).toBe('alipay')
    })

    it('should throw when my is not available for request', () => {
      expect(function () {
        alipayAdapter.request({})
      }).toThrow('Alipay runtime not available')
    })

    it('should throw when my is not available for getStorage', () => {
      expect(function () {
        alipayAdapter.getStorage('key')
      }).toThrow('Alipay runtime not available')
    })

    it('should throw when my is not available for setStorage', () => {
      expect(function () {
        alipayAdapter.setStorage('key', 'value')
      }).toThrow('Alipay runtime not available')
    })

    it('should throw when my is not available for navigateTo', () => {
      expect(function () {
        alipayAdapter.navigateTo({})
      }).toThrow('Alipay runtime not available')
    })

    it('should throw when my is not available for login', () => {
      expect(function () {
        alipayAdapter.login({})
      }).toThrow('Alipay runtime not available')
    })

    it('should throw when my is not available for getSystemInfo', () => {
      expect(function () {
        alipayAdapter.getSystemInfo()
      }).toThrow('Alipay runtime not available')
    })

    it('should call my.request when my is available', () => {
      global.my = { request: jest.fn() }
      jest.resetModules()
      var adapter = require('../../miniprogram/platform/adapters/alipay')
      adapter.request({ url: '/test' })
      expect(global.my.request).toHaveBeenCalledWith({ url: '/test' })
      delete global.my
    })
  })

  describe('tt adapter', () => {
    let ttAdapter

    beforeEach(() => {
      jest.resetModules()
      ttAdapter = require('../../miniprogram/platform/adapters/tt')
    })

    it('should have platform set to tt', () => {
      expect(ttAdapter.platform).toBe('tt')
    })

    it('should throw when tt is not available for request', () => {
      expect(function () {
        ttAdapter.request({})
      }).toThrow('TikTok runtime not available')
    })

    it('should throw when tt is not available for getStorage', () => {
      expect(function () {
        ttAdapter.getStorage('key')
      }).toThrow('TikTok runtime not available')
    })

    it('should throw when tt is not available for setStorage', () => {
      expect(function () {
        ttAdapter.setStorage('key', 'value')
      }).toThrow('TikTok runtime not available')
    })

    it('should throw when tt is not available for navigateTo', () => {
      expect(function () {
        ttAdapter.navigateTo({})
      }).toThrow('TikTok runtime not available')
    })

    it('should throw when tt is not available for login', () => {
      expect(function () {
        ttAdapter.login({})
      }).toThrow('TikTok runtime not available')
    })

    it('should throw when tt is not available for getSystemInfo', () => {
      expect(function () {
        ttAdapter.getSystemInfo()
      }).toThrow('TikTok runtime not available')
    })

    it('should call tt.request when tt is available', () => {
      global.tt = { request: jest.fn() }
      jest.resetModules()
      var adapter = require('../../miniprogram/platform/adapters/tt')
      adapter.request({ url: '/test' })
      expect(global.tt.request).toHaveBeenCalledWith({ url: '/test' })
      delete global.tt
    })
  })
})
