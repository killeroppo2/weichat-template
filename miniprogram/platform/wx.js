/**
 * @file WeChat platform adapter.
 * Wraps wx.* API calls into the unified platform interface.
 */

var abstract = require('./abstract')
var adapter = abstract.createAbstractAdapter('wx')

adapter.request = function (options) {
  return wx.request(options)
}

adapter.getStorage = function (key) {
  return wx.getStorageSync(key)
}

adapter.setStorage = function (key, value) {
  wx.setStorageSync(key, value)
}

adapter.removeStorage = function (key) {
  wx.removeStorageSync(key)
}

adapter.navigateTo = function (options) {
  return wx.navigateTo(options)
}

adapter.redirectTo = function (options) {
  return wx.redirectTo(options)
}

adapter.reLaunch = function (options) {
  return wx.reLaunch(options)
}

adapter.switchTab = function (options) {
  return wx.switchTab(options)
}

adapter.navigateBack = function (options) {
  return wx.navigateBack(options)
}

adapter.login = function (options) {
  return wx.login ? wx.login(options) : null
}

adapter.requestPayment = function (options) {
  return wx.requestPayment ? wx.requestPayment(options) : null
}

adapter.showToast = function (options) {
  return wx.showToast(options)
}

adapter.showModal = function (options) {
  return wx.showModal(options)
}

adapter.getSystemInfo = function () {
  return wx.getSystemInfoSync()
}

module.exports = adapter
