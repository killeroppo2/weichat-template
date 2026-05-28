/**
 * @file Platform detection and unified API export.
 * Detects the runtime environment and returns the appropriate adapter.
 */

function detectPlatform() {
  if (typeof wx !== 'undefined') return 'wx'
  if (typeof my !== 'undefined') return 'alipay'
  if (typeof tt !== 'undefined') return 'tt'
  return 'unknown'
}

function createPlatformAPI(platform) {
  var adapter
  switch (platform || detectPlatform()) {
    case 'alipay':
      adapter = require('./adapters/alipay')
      break
    case 'tt':
      adapter = require('./adapters/tt')
      break
    case 'wx':
    default:
      adapter = require('./wx')
      break
  }
  return adapter
}

module.exports = { detectPlatform, createPlatformAPI }
