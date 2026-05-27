const { ORDER_STATUS } = require('../../constants/order')
const { ORDER_FIXTURES } = require('../../mock/fixtures/orders')

function getOrderList(params = {}) {
  const { keyword = '', status = '全部', page = 1, pageSize = 10 } = params
  const filtered = ORDER_FIXTURES.filter((item) => {
    const matchKeyword = !keyword || item.customerName.includes(keyword) || item.id.includes(keyword)
    const matchStatus = status === '全部' || item.status === status
    return matchKeyword && matchStatus
  })

  const start = (page - 1) * pageSize
  const end = start + pageSize

  return Promise.resolve({
    list: filtered.slice(start, end),
    total: filtered.length
  })
}

function createOrder(data = {}) {
  return Promise.resolve({
    id: `ORD-${Date.now()}`,
    ...data
  })
}

function getMutableOrder(id) {
  return ORDER_FIXTURES.find((item) => item.id === id)
}

function getOrderDetail(id) {
  const order = getMutableOrder(id)
  return Promise.resolve(order || null)
}

function updateOrder(id, data = {}) {
  return Promise.resolve({
    id,
    ...data
  })
}

function transitionOrderStatus(id, action) {
  const order = getMutableOrder(id)

  if (!order) {
    return Promise.resolve(null)
  }

  const nextStatusMap = {
    pay: ORDER_STATUS.PENDING_SHIPMENT,
    ship: ORDER_STATUS.COMPLETED,
    complete: ORDER_STATUS.COMPLETED,
    cancel: ORDER_STATUS.CANCELLED
  }

  return Promise.resolve({
    ...order,
    status: nextStatusMap[action] || order.status
  })
}

module.exports = {
  getOrderList,
  createOrder,
  getOrderDetail,
  updateOrder,
  transitionOrderStatus
}
