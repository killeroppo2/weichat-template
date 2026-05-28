/**
 * @file Environment detection utilities for WeChat miniprogram.
 * Provides helpers to detect platform, version, and environment type.
 */

function getEnvironment() {
  var systemInfo
  try {
    systemInfo = wx.getAccountInfoSync() || {}
  } catch (_e) {
    systemInfo = {}
  }

  var miniProgram = (systemInfo && systemInfo.miniProgram) || {}

  return {
    platform: getPlatform(),
    version: miniProgram.version || '',
    SDKVersion: getSDKVersion(),
    isDevTools: checkIsDevTools(),
    envVersion: miniProgram.envVersion || 'develop'
  }
}

function getPlatform() {
  try {
    var info = wx.getSystemInfoSync ? wx.getSystemInfoSync() : {}
    return (info && info.platform) || 'unknown'
  } catch (_e) {
    return 'unknown'
  }
}

function getSDKVersion() {
  try {
    var info = wx.getSystemInfoSync ? wx.getSystemInfoSync() : {}
    return (info && info.SDKVersion) || ''
  } catch (_e) {
    return ''
  }
}

function checkIsDevTools() {
  try {
    var info = wx.getSystemInfoSync ? wx.getSystemInfoSync() : {}
    return (info && info.platform) === 'devtools'
  } catch (_e) {
    return false
  }
}

function isDevTools() {
  return checkIsDevTools()
}

function isSimulator() {
  var platform = getPlatform()
  return platform === 'devtools' || platform === 'simulator'
}

function isProduction() {
  var env = getEnvironment()
  return env.envVersion === 'release'
}

module.exports = {
  getEnvironment,
  isDevTools,
  isSimulator,
  isProduction
}
