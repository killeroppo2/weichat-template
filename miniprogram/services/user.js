const config = require('../config/index')
const { STORAGE_KEYS } = require('../constants/storage')
const { callFunction } = require('../utils/cloud')
const {
  getStorage,
  setStorage,
  removeStorage
} = require('../utils/storage')

function normalizeSession(result = {}) {
  return {
    openid: result.openid || '',
    appid: result.appid || '',
    unionid: result.unionid || '',
    fetchedAt: Date.now()
  }
}

async function fetchUserSession() {
  const runtimeConfig = config.getRuntimeConfig()
  const { result } = await callFunction(runtimeConfig.cloud.defaultFunctionName)
  return normalizeSession(result)
}

function getCachedUserSession() {
  return getStorage(STORAGE_KEYS.USER_SESSION, null)
}

function cacheUserSession(session) {
  setStorage(STORAGE_KEYS.USER_SESSION, session)
  return session
}

async function ensureUserSession(options = {}) {
  const { forceRefresh = false } = options
  const cachedSession = getCachedUserSession()

  if (!forceRefresh && cachedSession && cachedSession.openid) {
    return {
      ...cachedSession,
      source: 'cache'
    }
  }

  const session = await fetchUserSession()
  cacheUserSession(session)

  return {
    ...session,
    source: 'cloud'
  }
}

function clearUserSession() {
  removeStorage(STORAGE_KEYS.USER_SESSION)
}

module.exports = {
  fetchUserSession,
  getCachedUserSession,
  cacheUserSession,
  ensureUserSession,
  clearUserSession
}
