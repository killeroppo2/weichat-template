/**
 * @file Abstract platform interface.
 * All platform adapters must implement these methods.
 */

var PLATFORM_METHODS = [
  'request',
  'getStorage',
  'setStorage',
  'removeStorage',
  'navigateTo',
  'redirectTo',
  'reLaunch',
  'switchTab',
  'navigateBack',
  'login',
  'requestPayment',
  'showToast',
  'showModal',
  'getSystemInfo'
]

function createAbstractAdapter(name) {
  var adapter = { platform: name }
  PLATFORM_METHODS.forEach(function (method) {
    adapter[method] = function () {
      throw new Error(name + ' adapter: ' + method + ' not implemented')
    }
  })
  return adapter
}

module.exports = { PLATFORM_METHODS, createAbstractAdapter }
