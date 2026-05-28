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

    it('should reject when my is not available for request', () => {
      return expect(alipayAdapter.request({})).rejects.toThrow('Alipay runtime not available')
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

    it('should reject when my is not available for navigateTo', () => {
      return expect(alipayAdapter.navigateTo({})).rejects.toThrow('Alipay runtime not available')
    })

    it('should reject when my is not available for redirectTo', () => {
      return expect(alipayAdapter.redirectTo({})).rejects.toThrow('Alipay runtime not available')
    })

    it('should reject when my is not available for showToast', () => {
      return expect(alipayAdapter.showToast({})).rejects.toThrow('Alipay runtime not available')
    })

    it('should reject when my is not available for showModal', () => {
      return expect(alipayAdapter.showModal({})).rejects.toThrow('Alipay runtime not available')
    })

    it('should reject when my is not available for login', () => {
      return expect(alipayAdapter.login({})).rejects.toThrow('Alipay runtime not available')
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

    it('should reject when tt is not available for request', () => {
      return expect(ttAdapter.request({})).rejects.toThrow('TikTok runtime not available')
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

    it('should reject when tt is not available for navigateTo', () => {
      return expect(ttAdapter.navigateTo({})).rejects.toThrow('TikTok runtime not available')
    })

    it('should reject when tt is not available for redirectTo', () => {
      return expect(ttAdapter.redirectTo({})).rejects.toThrow('TikTok runtime not available')
    })

    it('should reject when tt is not available for showToast', () => {
      return expect(ttAdapter.showToast({})).rejects.toThrow('TikTok runtime not available')
    })

    it('should reject when tt is not available for showModal', () => {
      return expect(ttAdapter.showModal({})).rejects.toThrow('TikTok runtime not available')
    })

    it('should reject when tt is not available for login', () => {
      return expect(ttAdapter.login({})).rejects.toThrow('TikTok runtime not available')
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
