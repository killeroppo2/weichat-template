describe('platform/wx', () => {
  let adapter

  beforeEach(() => {
    jest.resetModules()
    adapter = require('../../miniprogram/platform/wx')
  })

  it('should have platform set to wx', () => {
    expect(adapter.platform).toBe('wx')
  })

  it('should call wx.request', () => {
    var opts = { url: '/test' }
    adapter.request(opts)
    expect(global.wx.request).toHaveBeenCalledWith(opts)
  })

  it('should call wx.getStorageSync', () => {
    adapter.getStorage('key')
    expect(global.wx.getStorageSync).toHaveBeenCalledWith('key')
  })

  it('should call wx.setStorageSync', () => {
    adapter.setStorage('key', 'value')
    expect(global.wx.setStorageSync).toHaveBeenCalledWith('key', 'value')
  })

  it('should call wx.removeStorageSync', () => {
    adapter.removeStorage('key')
    expect(global.wx.removeStorageSync).toHaveBeenCalledWith('key')
  })

  it('should call wx.navigateTo', () => {
    var opts = { url: '/pages/home' }
    adapter.navigateTo(opts)
    expect(global.wx.navigateTo).toHaveBeenCalledWith(opts)
  })

  it('should call wx.redirectTo', () => {
    var opts = { url: '/pages/home' }
    adapter.redirectTo(opts)
    expect(global.wx.redirectTo).toHaveBeenCalledWith(opts)
  })

  it('should call wx.reLaunch', () => {
    var opts = { url: '/pages/home' }
    adapter.reLaunch(opts)
    expect(global.wx.reLaunch).toHaveBeenCalledWith(opts)
  })

  it('should call wx.switchTab', () => {
    var opts = { url: '/pages/home' }
    adapter.switchTab(opts)
    expect(global.wx.switchTab).toHaveBeenCalledWith(opts)
  })

  it('should call wx.navigateBack', () => {
    var opts = { delta: 1 }
    adapter.navigateBack(opts)
    expect(global.wx.navigateBack).toHaveBeenCalledWith(opts)
  })

  it('should call wx.showToast', () => {
    var opts = { title: 'test' }
    adapter.showToast(opts)
    expect(global.wx.showToast).toHaveBeenCalledWith(opts)
  })

  it('should call wx.showModal', () => {
    var opts = { title: 'confirm' }
    adapter.showModal(opts)
    expect(global.wx.showModal).toHaveBeenCalledWith(opts)
  })

  it('should call wx.getSystemInfoSync', () => {
    adapter.getSystemInfo()
    expect(global.wx.getSystemInfoSync).toHaveBeenCalled()
  })

  it('should return null for login when wx.login is undefined', () => {
    var originalLogin = global.wx.login
    delete global.wx.login
    expect(adapter.login({})).toBeNull()
    global.wx.login = originalLogin
  })

  it('should call wx.login when available', () => {
    global.wx.login = jest.fn()
    adapter.login({ timeout: 1000 })
    expect(global.wx.login).toHaveBeenCalledWith({ timeout: 1000 })
  })

  it('should return null for requestPayment when wx.requestPayment is undefined', () => {
    var original = global.wx.requestPayment
    delete global.wx.requestPayment
    expect(adapter.requestPayment({})).toBeNull()
    global.wx.requestPayment = original
  })

  it('should call wx.requestPayment when available', () => {
    global.wx.requestPayment = jest.fn()
    adapter.requestPayment({ totalFee: 100 })
    expect(global.wx.requestPayment).toHaveBeenCalledWith({ totalFee: 100 })
  })
})
