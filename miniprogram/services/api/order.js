const { request } = require('../../utils/request')

function getOrderList(params = {}) {
  return request({
    url: '/order/list',
    method: 'GET',
    data: params,
    withAuth: true
  })
}

function createOrder(data = {}) {
  return request({
    url: '/order/create',
    method: 'POST',
    data,
    withAuth: true
  })
}

function getOrderDetail(id) {
  return request({
    url: `/order/detail/${id}`,
    method: 'GET',
    withAuth: true
  })
}

function updateOrder(id, data = {}) {
  return request({
    url: `/order/update/${id}`,
    method: 'POST',
    data,
    withAuth: true
  })
}

function transitionOrderStatus(id, action) {
  return request({
    url: `/order/action/${id}`,
    method: 'POST',
    data: {
      action
    },
    withAuth: true
  })
}

module.exports = {
  getOrderList,
  createOrder,
  getOrderDetail,
  updateOrder,
  transitionOrderStatus
}
