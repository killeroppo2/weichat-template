const { STORAGE_KEYS } = require('../constants/storage')
const { getStorage, setStorage } = require('./storage')

function getToken() {
  const session = getStorage(STORAGE_KEYS.USER_SESSION, null)
  if (session && session.openid) {
    return session.openid
  }
  return null
}

function setToken(token) {
  const session = getStorage(STORAGE_KEYS.USER_SESSION, null) || {}
  session.openid = token
  setStorage(STORAGE_KEYS.USER_SESSION, session)
}

function getCachedSession() {
  return getStorage(STORAGE_KEYS.USER_SESSION, null)
}

module.exports = {
  getToken,
  setToken,
  getCachedSession
}
