const pageStatus = require('../../behaviors/page-status')
const config = require('../../config/index')
const { AUTH_MODE } = require('../../constants/auth')
const { ROUTES } = require('../../constants/routes')
const actions = require('../../store/actions')
const { reLaunch } = require('../../utils/router')

Page({
  behaviors: [pageStatus],

  data: {
    projectName: config.appName,
    authMode: AUTH_MODE.MOCK,
    authModeLabel: '会话登录模式',
    redirectTarget: ROUTES.HOME,
    session: null
  },

  onLoad(options = {}) {
    this.setData({
      redirectTarget: options.redirect || ROUTES.HOME
    })
  },

  async handleMockLogin() {
    this.setPageLoading(true)
    this.clearPageError()

    try {
      const session = await actions.refreshSession()
      getApp().setUserSession(session)

      this.setData({
        session
      })

      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })

      setTimeout(() => {
        reLaunch(this.data.redirectTarget).catch(() => {
          reLaunch(ROUTES.HOME)
        })
      }, 300)
    } catch (error) {
      this.setPageError(error.errMsg || error.message || '登录失败')
    } finally {
      this.setPageLoading(false)
    }
  }
})
