const { request } = require('../../utils/request')

function get__SERVICE_NAME_PASCAL__List(params = {}) {
  return request({
    url: '/__SERVICE_NAME__/list',
    method: 'GET',
    data: params,
    withAuth: true
  })
}

function get__SERVICE_NAME_PASCAL__Detail(id) {
  return request({
    url: '/__SERVICE_NAME__/detail',
    method: 'GET',
    data: { id },
    withAuth: true
  })
}

module.exports = {
  get__SERVICE_NAME_PASCAL__List,
  get__SERVICE_NAME_PASCAL__Detail
}
