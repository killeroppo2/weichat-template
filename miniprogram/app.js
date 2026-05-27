const config = require('./config/index')
const { getCachedUserSession } = require('./services/user')
const store = require('./store/index')
const { initCloud } = require('./utils/cloud')

App({
  onLaunch() {
    const runtimeConfig = config.getRuntimeConfig()
    const systemInfo = this.getSystemInfo()
    const cloudState = initCloud()
    const userSession = getCachedUserSession()

    this.globalData = {
      config: runtimeConfig,
      systemInfo,
      cloudState,
      userSession
    }

    store.setState({
      userSession,
      appReady: true
    })
  },

  getSystemInfo() {
    try {
      return wx.getSystemInfoSync()
    } catch (error) {
      console.warn('获取系统信息失败', error)
      return {}
    }
  },

  setUserSession(session) {
    this.globalData.userSession = session
    store.setState({
      userSession: session
    })
  },

  clearUserSession() {
    this.globalData.userSession = null
    store.setState({
      userSession: null
    })
  },

  globalData: {
    config: config.getRuntimeConfig(),
    systemInfo: {},
    cloudState: null,
    userSession: null
  }
})
