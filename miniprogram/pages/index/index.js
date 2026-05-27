const pageStatus = require('../../behaviors/page-status')
const { AUTH_MODE } = require('../../constants/auth')
const config = require('../../config/index')
const { ROUTES } = require('../../constants/routes')
const { ensureUserSession } = require('../../services/user')
const store = require('../../store/index')
const { navigateToSmart } = require('../../utils/router')

Page({
  behaviors: [pageStatus],

  data: {
    projectName: config.appName,
    projectDescription: config.appDescription,
    cloudFunctionName: config.cloud.defaultFunctionName,
    authModeLabel: AUTH_MODE.MOCK,
    envLabel: config.env.label,
    envVersion: config.env.key,
    sdkVersion: '',
    envId: '',
    cloudAvailable: false,
    cloudConfigured: false,
    cloudMessage: '',
    openid: '',
    sessionSource: '',
    storeUserOpenid: '',
    quickStartSteps: [
      '按 develop / trial / release 维护 miniprogram/config/env.js。',
      '在微信开发者工具里上传并部署 getOpenId 云函数。',
      '按业务需求新增页面、服务层、云函数和数据结构。'
    ],
    templateHighlights: [
      '多环境配置',
      '路由工具',
      '用户会话服务',
      '统一配置入口',
      '云开发初始化封装',
      '通用请求工具',
      '本地缓存工具',
      '通用首页占位',
      '基础全局样式 token'
    ]
  },

  onLoad() {
    const app = getApp()
    const { systemInfo = {}, cloudState = {} } = app.globalData || {}
    this.unsubscribeStore = store.subscribe((state) => {
      this.setData({
        storeUserOpenid: state.userSession ? state.userSession.openid : ''
      })
    })

    this.setData({
      sdkVersion: systemInfo.SDKVersion || '未知',
      envId: cloudState.envId || '使用当前开发工具环境',
      cloudAvailable: !!cloudState.available,
      cloudConfigured: !!cloudState.configured,
      cloudMessage: cloudState.message || '',
      storeUserOpenid: app.globalData.userSession ? app.globalData.userSession.openid : ''
    })

    if (cloudState.available) {
      this.loadOpenId()
    } else {
      this.setPageError('当前环境不可用')
    }
  },

  onUnload() {
    if (this.unsubscribeStore) {
      this.unsubscribeStore()
      this.unsubscribeStore = null
    }
  },

  async loadOpenId() {
    this.setPageLoading(true)
    this.clearPageError()
    this.clearPageEmpty()

    try {
      const session = await ensureUserSession()
      getApp().setUserSession(session)

      this.setData({
        openid: session.openid || '',
        sessionSource: session.source || ''
      })
      this.setPageLoading(false)
    } catch (error) {
      this.setPageError(error.errMsg || error.message || '调用云函数失败')
    }
  },

  async handleForceRefresh() {
    this.setPageLoading(true)
    this.clearPageError()

    try {
      const session = await ensureUserSession({ forceRefresh: true })
      getApp().setUserSession(session)
      this.setData({
        openid: session.openid || '',
        sessionSource: session.source || ''
      })
      this.setPageLoading(false)
    } catch (error) {
      this.setPageError(error.errMsg || error.message || '刷新会话失败')
    }
  },

  handleRefresh() {
    if (!this.data.cloudAvailable) {
      wx.showToast({
        title: '当前环境不可用',
        icon: 'none'
      })
      return
    }

    this.loadOpenId()
  },

  handleOpenProfile() {
    navigateToSmart(ROUTES.PROFILE, {
      from: 'index'
    }).catch((error) => {
      wx.showToast({
        title: error.errMsg || '跳转失败',
        icon: 'none'
      })
    })
  },

  handleOpenLogin() {
    navigateToSmart(ROUTES.LOGIN, {
      redirect: ROUTES.HOME
    }).catch((error) => {
      wx.showToast({
        title: error.errMsg || '跳转失败',
        icon: 'none'
      })
    })
  },

  handleCopyOpenId() {
    if (!this.data.openid) {
      wx.showToast({
        title: '暂无可复制的 OpenID',
        icon: 'none'
      })
      return
    }

    wx.setClipboardData({
      data: this.data.openid
    })
  }
})
