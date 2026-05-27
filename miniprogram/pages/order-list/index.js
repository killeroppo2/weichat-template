const authGuard = require('../../behaviors/auth-guard')
const listPage = require('../../behaviors/list-page')
const pageStatus = require('../../behaviors/page-status')
const { ROUTES } = require('../../constants/routes')
const { getOrderList } = require('../../services/modules/order')
const feedback = require('../../utils/feedback')
const { createPagination, normalizeListResponse } = require('../../utils/list')
const { navigateTo } = require('../../utils/router')

Page({
  behaviors: [pageStatus, authGuard, listPage],

  data: {
    keyword: '',
    filterTabs: [
      { label: '全部', value: '全部' },
      { label: '待支付', value: '待支付' },
      { label: '待发货', value: '待发货' },
      { label: '已完成', value: '已完成' }
    ],
    activeFilter: '全部'
  },

  onLoad() {
    if (!this.requireAuth()) {
      return
    }

    this.loadOrders()
  },

  async loadOrders(options = {}) {
    const { reset = false } = options

    if (reset) {
      this.resetListState()
    }

    const { pagination, keyword, activeFilter } = this.data
    const query = {
      ...createPagination(pagination),
      keyword,
      status: activeFilter
    }

    this.setPageLoading(true)
    this.clearPageError()

    try {
      const result = await getOrderList(query)
      const { list, total } = normalizeListResponse(result)
      const normalizedList = activeFilter === '全部'
        ? list
        : list.filter((item) => item.status === activeFilter)

      this.appendList(normalizedList, total)

      if (!normalizedList.length) {
        this.setPageEmpty('当前筛选条件下暂无订单')
      } else {
        this.clearPageEmpty()
      }

      this.setPageLoading(false)
    } catch (error) {
      this.setPageError(error.message || '订单加载失败')
    }
  },

  handleKeywordChange(event) {
    this.setData({
      keyword: event.detail.value
    })
  },

  handleSearch() {
    this.loadOrders({ reset: true })
  },

  handleClearSearch() {
    this.setData({
      keyword: ''
    })
    this.loadOrders({ reset: true })
  },

  handleFilterTap(event) {
    this.setData({
      activeFilter: event.detail.value
    })
    this.loadOrders({ reset: true })
  },

  onPullDownRefresh() {
    this.setRefreshing(true)
    this.loadOrders({ reset: true }).finally(() => {
      this.setRefreshing(false)
      wx.stopPullDownRefresh()
    })
  },

  onReachBottom() {
    if (this.data.pagination.finished || this.data.loading) {
      return
    }

    this.loadOrders()
  },

  handleCreateOrder() {
    navigateTo(ROUTES.ORDER_FORM).catch(() => {
      feedback.showError('页面跳转失败')
    })
  },

  handleOpenDetail(event) {
    navigateTo(ROUTES.ORDER_DETAIL, {
      id: event.currentTarget.dataset.id
    }).catch(() => {
      feedback.showError('页面跳转失败')
    })
  }
})
