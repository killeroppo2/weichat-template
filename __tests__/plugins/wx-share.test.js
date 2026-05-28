const { createPluginSystem } = require('../../miniprogram/core/plugin')
const { wxSharePlugin } = require('../../plugins/wx-share')

describe('plugins/wx-share', () => {
  let pluginSystem

  beforeEach(() => {
    pluginSystem = createPluginSystem()
    // Reset plugin methods
    delete wxSharePlugin.setShareInfo
    delete wxSharePlugin.getShareInfo
    delete wxSharePlugin.getShareCard
  })

  it('should have correct name', () => {
    expect(wxSharePlugin.name).toBe('wx-share')
  })

  it('should register onNavigate hook', () => {
    pluginSystem.register(wxSharePlugin)
    var handlers = pluginSystem.getHookHandlers('onNavigate')
    expect(handlers.length).toBe(1)
  })

  it('should return route with shareEnabled from onNavigate hook', () => {
    pluginSystem.register(wxSharePlugin)
    var results = pluginSystem.hook('onNavigate', '/pages/index/index')
    expect(results[0]).toEqual({ route: '/pages/index/index', shareEnabled: true })
  })

  describe('setShareInfo/getShareInfo', () => {
    beforeEach(() => {
      pluginSystem.register(wxSharePlugin)
    })

    it('should store and retrieve share config', () => {
      wxSharePlugin.setShareInfo({ title: 'Hello', path: '/pages/home' })
      var info = wxSharePlugin.getShareInfo()
      expect(info.title).toBe('Hello')
      expect(info.path).toBe('/pages/home')
    })

    it('should return a copy of the config', () => {
      wxSharePlugin.setShareInfo({ title: 'Test' })
      var info = wxSharePlugin.getShareInfo()
      info.title = 'Modified'
      expect(wxSharePlugin.getShareInfo().title).toBe('Test')
    })

    it('should merge config on setShareInfo', () => {
      wxSharePlugin.setShareInfo({ title: 'First' })
      wxSharePlugin.setShareInfo({ imageUrl: 'http://img.png' })
      var info = wxSharePlugin.getShareInfo()
      expect(info.title).toBe('First')
      expect(info.imageUrl).toBe('http://img.png')
    })
  })

  describe('getShareCard', () => {
    beforeEach(() => {
      pluginSystem.register(wxSharePlugin)
    })

    it('should return share config without overrides', () => {
      wxSharePlugin.setShareInfo({ title: 'Card', path: '/page' })
      var card = wxSharePlugin.getShareCard()
      expect(card.title).toBe('Card')
      expect(card.path).toBe('/page')
    })

    it('should merge overrides into share card', () => {
      wxSharePlugin.setShareInfo({ title: 'Original', path: '/original' })
      var card = wxSharePlugin.getShareCard({ title: 'Override' })
      expect(card.title).toBe('Override')
      expect(card.path).toBe('/original')
    })
  })
})
