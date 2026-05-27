function setStorage(key, value) {
  wx.setStorageSync(key, value)
}

function getStorage(key, defaultValue = null) {
  try {
    const value = wx.getStorageSync(key)
    return (value === '' || value === undefined || value === null) ? defaultValue : value
  } catch (error) {
    return defaultValue
  }
}

function removeStorage(key) {
  wx.removeStorageSync(key)
}

function clearStorage() {
  wx.clearStorageSync()
}

module.exports = {
  setStorage,
  getStorage,
  removeStorage,
  clearStorage
}
