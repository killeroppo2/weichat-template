/**
 * @file TikTok/Douyin Mini-Program adapter stub.
 * Maps the unified platform interface to tt.* API calls.
 */

var abstract = require('../abstract')
var adapter = abstract.createAbstractAdapter('tt')

adapter.request = function (options) {
  if (typeof tt !== 'undefined') return tt.request(options)
  return Promise.reject(new Error('TikTok runtime not available'))
}

adapter.getStorage = function (key) {
  if (typeof tt !== 'undefined') return tt.getStorageSync(key)
  throw new Error('TikTok runtime not available')
}

adapter.setStorage = function (key, value) {
  if (typeof tt !== 'undefined') return tt.setStorageSync(key, value)
  throw new Error('TikTok runtime not available')
}

adapter.removeStorage = function (key) {
  if (typeof tt !== 'undefined') return tt.removeStorageSync(key)
  throw new Error('TikTok runtime not available')
}

adapter.navigateTo = function (options) {
  if (typeof tt !== 'undefined') return tt.navigateTo(options)
  return Promise.reject(new Error('TikTok runtime not available'))
}

adapter.redirectTo = function (options) {
  if (typeof tt !== 'undefined') return tt.redirectTo(options)
  return Promise.reject(new Error('TikTok runtime not available'))
}

adapter.reLaunch = function (options) {
  if (typeof tt !== 'undefined') return tt.reLaunch(options)
  return Promise.reject(new Error('TikTok runtime not available'))
}

adapter.switchTab = function (options) {
  if (typeof tt !== 'undefined') return tt.switchTab(options)
  return Promise.reject(new Error('TikTok runtime not available'))
}

adapter.navigateBack = function (options) {
  if (typeof tt !== 'undefined') return tt.navigateBack(options)
  return Promise.reject(new Error('TikTok runtime not available'))
}

adapter.login = function (options) {
  if (typeof tt !== 'undefined') return tt.login(options)
  return Promise.reject(new Error('TikTok runtime not available'))
}

adapter.requestPayment = function (options) {
  if (typeof tt !== 'undefined') return tt.requestPayment(options)
  return Promise.reject(new Error('TikTok runtime not available'))
}

adapter.showToast = function (options) {
  if (typeof tt !== 'undefined') return tt.showToast(options)
  return Promise.reject(new Error('TikTok runtime not available'))
}

adapter.showModal = function (options) {
  if (typeof tt !== 'undefined') return tt.showModal(options)
  return Promise.reject(new Error('TikTok runtime not available'))
}

adapter.getSystemInfo = function () {
  if (typeof tt !== 'undefined') return tt.getSystemInfoSync()
  throw new Error('TikTok runtime not available')
}

module.exports = adapter
