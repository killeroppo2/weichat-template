const pageStatus = require('../../behaviors/page-status')
const authGuard = require('../../behaviors/auth-guard')
const config = require('../../config/index')
const { ROUTES } = require('../../constants/routes')
const {
  ensureUserSession,
  getCachedUserSession,
  clearUserSession
} = require('../../services/user')
const actions = require('../../store/actions')
const store = require('../../store/index')
const { navigateBack, reLaunch } = require('../../utils/router')

Page({
  behaviors: [pageStatus, authGuard],

  data: {
    projectName: config.appName,
    envLabel: config.env.label,
    envVersion: config.env.key,
    session: null,
    message: '当前没有缓存会话。',
    routeSource: '',
    storeUserOpenid: ''
  },

  onLoad(options = {}) {
    this.setData({
      routeSource: options.from || ''
    })
  },

  onShow() {
    if (this.getTabBar && this.getTabBar()) {
      this.getTabBar().setSelected(ROUTES.PROFILE)
    }

    if (!this.requireAuth()) {
      return
    }

    this.syncCachedSession()
  },

  onReady() {
    this.unsubscribeStore = store.subscribe((state) => {
      this.setData({
        storeUserOpenid: state.userSession ? state.userSession.openid : ''
      })
    })
  },

  onUnload() {
    if (this.unsubscribeStore) {
      this.unsubscribeStore()
      this.unsubscribeStore = null
    }
  },

  syncCachedSession() {
    const session = getCachedUserSession()

    this.setData({
      session,
      message: session ? '当前展示的是本地缓存的用户会话。' : '当前没有缓存会话。',
      storeUserOpenid: getApp().globalData.userSession ? getApp().globalData.userSession.openid : ''
    })
  },

  async handleRefreshSession() {
    this.setPageLoading(true)
    this.clearPageError()
    this.setData({
      message: ''
    })

    try {
      const session = await ensureUserSession({ forceRefresh: true })

      getApp().setUserSession(session)
      this.setData({
        session,
        message: '已从云函数刷新并写入本地缓存。'
      })
      this.setPageLoading(false)
    } catch (error) {
      this.setPageError(error.errMsg || error.message || '刷新会话失败')
    }
  },

  handleClearSession() {
    clearUserSession()
    actions.logout()
    getApp().clearUserSession()
    this.setData({
      session: null,
      message: '本地会话缓存已清除。'
    })
  },

  handleBack() {
    navigateBack().catch(() => {
      reLaunch(ROUTES.HOME)
    })
  }
})
