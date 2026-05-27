const authGuard = require('../../behaviors/auth-guard')
const pageStatus = require('../../behaviors/page-status')
const {
  ORDER_ACTION,
  ORDER_ACTION_LABEL,
  ORDER_STATUS_FLOW
} = require('../../constants/order')
const { ROUTES } = require('../../constants/routes')
const { getOrderDetail, transitionOrderStatus } = require('../../services/modules/order')
const feedback = require('../../utils/feedback')
const { hasPermission } = require('../../utils/permission')
const { navigateTo } = require('../../utils/router')

Page({
  behaviors: [pageStatus, authGuard],

  data: {
    order: null,
    orderId: '',
    actionButtons: [],
    permissions: ['order.view', 'order.edit', 'order.pay', 'order.ship', 'order.cancel']
  },

  onLoad(options = {}) {
    if (!this.requireAuth()) {
      return
    }

    this.setData({
      orderId: options.id || ''
    })
    this.loadDetail()
  },

  async loadDetail() {
    this.setPageLoading(true)
    this.clearPageError()

    try {
      const order = await getOrderDetail(this.data.orderId)

      if (!order) {
        this.setPageEmpty('未找到对应订单')
        this.setPageLoading(false)
        return
      }

      this.setData({
        order
      })
      this.syncActionButtons(order)
      this.clearPageEmpty()
      this.setPageLoading(false)
    } catch (error) {
      this.setPageError(error.message || '订单详情加载失败')
    }
  },

  syncActionButtons(order) {
    const statusActions = ORDER_STATUS_FLOW[order.status] || []
    const actionButtons = statusActions.filter((action) => {
      return hasPermission(`order.${action}`, this.data.permissions)
    }).map((action) => {
      return {
        key: action,
        label: ORDER_ACTION_LABEL[action]
      }
    })

    this.setData({
      actionButtons
    })
  },

  handleEdit() {
    navigateTo(ROUTES.ORDER_EDIT, {
      id: this.data.orderId
    }).catch(() => {
      feedback.showError('跳转失败')
    })
  },

  async handleAction(event) {
    const { action } = event.currentTarget.dataset

    if (action === ORDER_ACTION.EDIT) {
      this.handleEdit()
      return
    }

    try {
      const order = await transitionOrderStatus(this.data.orderId, action)

      if (!order) {
        feedback.showError('操作失败')
        return
      }

      this.setData({
        order
      })
      this.syncActionButtons(order)
      feedback.showSuccess('订单状态已更新')
    } catch (error) {
      feedback.showError(error.message || '操作失败')
    }
  }
})
