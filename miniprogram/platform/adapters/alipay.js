/**
 * @file Alipay Mini-Program adapter stub.
 * Maps the unified platform interface to my.* API calls.
 */

var abstract = require('../abstract')
var adapter = abstract.createAbstractAdapter('alipay')

adapter.request = function (options) {
  if (typeof my !== 'undefined') return my.request(options)
  return Promise.reject(new Error('Alipay runtime not available'))
}

adapter.getStorage = function (key) {
  if (typeof my !== 'undefined') return my.getStorageSync({ key: key }).data
  throw new Error('Alipay runtime not available')
}

adapter.setStorage = function (key, value) {
  if (typeof my !== 'undefined') return my.setStorageSync({ key: key, data: value })
  throw new Error('Alipay runtime not available')
}

adapter.removeStorage = function (key) {
  if (typeof my !== 'undefined') return my.removeStorageSync({ key: key })
  throw new Error('Alipay runtime not available')
}

adapter.navigateTo = function (options) {
  if (typeof my !== 'undefined') return my.navigateTo(options)
  return Promise.reject(new Error('Alipay runtime not available'))
}

adapter.redirectTo = function (options) {
  if (typeof my !== 'undefined') return my.redirectTo(options)
  return Promise.reject(new Error('Alipay runtime not available'))
}

adapter.reLaunch = function (options) {
  if (typeof my !== 'undefined') return my.reLaunch(options)
  return Promise.reject(new Error('Alipay runtime not available'))
}

adapter.switchTab = function (options) {
  if (typeof my !== 'undefined') return my.switchTab(options)
  return Promise.reject(new Error('Alipay runtime not available'))
}

adapter.navigateBack = function (options) {
  if (typeof my !== 'undefined') return my.navigateBack(options)
  return Promise.reject(new Error('Alipay runtime not available'))
}

adapter.login = function (options) {
  if (typeof my !== 'undefined') return my.getAuthCode(options)
  return Promise.reject(new Error('Alipay runtime not available'))
}

adapter.requestPayment = function (options) {
  if (typeof my !== 'undefined') return my.tradePay(options)
  return Promise.reject(new Error('Alipay runtime not available'))
}

adapter.showToast = function (options) {
  if (typeof my !== 'undefined') return my.showToast(options)
  return Promise.reject(new Error('Alipay runtime not available'))
}

adapter.showModal = function (options) {
  if (typeof my !== 'undefined') return my.confirm(options)
  return Promise.reject(new Error('Alipay runtime not available'))
}

adapter.getSystemInfo = function () {
  if (typeof my !== 'undefined') return my.getSystemInfoSync()
  throw new Error('Alipay runtime not available')
}

module.exports = adapter
