const config = require('../../config/index')
const mockOrderService = require('../mock/order')
const apiOrderService = require('../api/order')

function getService() {
  const runtimeConfig = config.getRuntimeConfig()
  return runtimeConfig.features.orderDataSource === 'api' ? apiOrderService : mockOrderService
}

function getOrderList(params = {}) {
  return getService().getOrderList(params)
}

function createOrder(data = {}) {
  return getService().createOrder(data)
}

function getOrderDetail(id) {
  return getService().getOrderDetail(id)
}

function updateOrder(id, data = {}) {
  return getService().updateOrder(id, data)
}

function transitionOrderStatus(id, action) {
  return getService().transitionOrderStatus(id, action)
}

module.exports = {
  getOrderList,
  createOrder,
  getOrderDetail,
  updateOrder,
  transitionOrderStatus
}
