describe('platform/index', () => {
  let detectPlatform, createPlatformAPI

  beforeEach(() => {
    jest.resetModules()
    var platform = require('../../miniprogram/platform/index')
    detectPlatform = platform.detectPlatform
    createPlatformAPI = platform.createPlatformAPI
  })

  describe('detectPlatform', () => {
    it('should return wx when global wx exists', () => {
      expect(detectPlatform()).toBe('wx')
    })

    it('should return alipay when global my exists and wx does not', () => {
      var originalWx = global.wx
      delete global.wx
      global.my = {}
      jest.resetModules()
      var platform = require('../../miniprogram/platform/index')
      expect(platform.detectPlatform()).toBe('alipay')
      delete global.my
      global.wx = originalWx
    })

    it('should return tt when global tt exists and wx/my do not', () => {
      var originalWx = global.wx
      delete global.wx
      global.tt = {}
      jest.resetModules()
      var platform = require('../../miniprogram/platform/index')
      expect(platform.detectPlatform()).toBe('tt')
      delete global.tt
      global.wx = originalWx
    })

    it('should return unknown when no platform globals exist', () => {
      var originalWx = global.wx
      delete global.wx
      jest.resetModules()
      var platform = require('../../miniprogram/platform/index')
      expect(platform.detectPlatform()).toBe('unknown')
      global.wx = originalWx
    })
  })

  describe('createPlatformAPI', () => {
    it('should return wx adapter by default', () => {
      var adapter = createPlatformAPI()
      expect(adapter.platform).toBe('wx')
    })

    it('should return wx adapter when platform is wx', () => {
      var adapter = createPlatformAPI('wx')
      expect(adapter.platform).toBe('wx')
    })

    it('should return alipay adapter when platform is alipay', () => {
      var adapter = createPlatformAPI('alipay')
      expect(adapter.platform).toBe('alipay')
    })

    it('should return tt adapter when platform is tt', () => {
      var adapter = createPlatformAPI('tt')
      expect(adapter.platform).toBe('tt')
    })

    it('should default to wx for unknown platform strings', () => {
      var adapter = createPlatformAPI('other')
      expect(adapter.platform).toBe('wx')
    })
  })
})
