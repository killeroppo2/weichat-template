const authGuard = require('../../behaviors/auth-guard')
const pageStatus = require('../../behaviors/page-status')
const config = require('../../config/index')
const { ROUTES } = require('../../constants/routes')
const { callFunction } = require('../../utils/cloud')
const { getExampleList } = require('../../services/modules/example')
const actions = require('../../store/actions')
const store = require('../../store/index')
const feedback = require('../../utils/feedback')
const logger = require('../../utils/logger')
const { track } = require('../../utils/track')
const { navigateToSmart } = require('../../utils/router')

Page({
  behaviors: [pageStatus, authGuard],

  data: {
    projectName: config.appName,
    envLabel: config.env.label,
    sessionOpenid: '',
    cards: [
      {
        title: '业务总览',
        value: '03',
        desc: '适合替换成订单、用户、待办等核心指标'
      },
      {
        title: '今日任务',
        value: '08',
        desc: '可替换成业务待处理事项和提醒'
      },
      {
        title: '模块入口',
        value: '04',
        desc: '用于聚合常用业务页面的快捷入口'
      }
    ],
    shortcuts: [
      {
        title: '订单列表',
        desc: '查看列表页、搜索和空态示例',
        route: ROUTES.ORDER_LIST
      },
      {
        title: '新建订单',
        desc: '查看表单页和防重复提交示例',
        route: ROUTES.ORDER_FORM
      },
      {
        title: '会话信息',
        desc: '查看当前用户会话和环境',
        route: ROUTES.PROFILE
      },
      {
        title: '开发入口',
        desc: '回到模板说明和基础能力页',
        route: ROUTES.HOME
      }
    ],
    apiMessage: '尚未调用远端接口',
    stats: null
  },

  onLoad() {
    if (!this.requireAuth()) {
      return
    }

    this.unsubscribeStore = store.subscribe((state) => {
      this.setData({
        sessionOpenid: state.userSession ? state.userSession.openid : ''
      })
    })

    const app = getApp()
    this.setData({
      sessionOpenid: app.globalData.userSession ? app.globalData.userSession.openid : ''
    })

    this.loadStats()
  },

  onShow() {
    if (this.getTabBar && this.getTabBar()) {
      this.getTabBar().setSelected(ROUTES.DASHBOARD)
    }

    actions.refreshSessionIfNeeded().catch(() => {})
  },

  onUnload() {
    if (this.unsubscribeStore) {
      this.unsubscribeStore()
      this.unsubscribeStore = null
    }
  },

  async handleMockApi() {
    this.setPageLoading(true)
    this.clearPageError()
    track('dashboard_mock_api_click', {
      page: 'dashboard'
    })

    try {
      await getExampleList({
        page: 1
      })

      this.setData({
        apiMessage: '接口示例已触发。将 example 接口替换成你的真实业务接口即可。'
      })
      feedback.showSuccess('接口调用完成')
      logger.info('dashboard mock api success')
      this.setPageLoading(false)
    } catch (error) {
      logger.error('dashboard mock api failed', error)
      this.setPageError(error.message || error.errMsg || '接口调用失败')
    }
  },

  async loadStats() {
    try {
      const { result } = await callFunction('getOrderStats')
      this.setData({
        stats: result
      })
    } catch (error) {
      logger.warn('load order stats failed', error)
    }
  },

  handleOpenRoute(event) {
    const { route } = event.currentTarget.dataset

    navigateToSmart(route).catch((error) => {
      this.setPageError(error.errMsg || '页面跳转失败')
    })
  }
})
