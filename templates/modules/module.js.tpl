const { request } = require('../../utils/request')

function __FUNCTION_NAME__(params = {}) {
  return request({
    url: '/__MODULE_NAME__/list',
    method: 'GET',
    data: params,
    withAuth: true
  })
}

module.exports = {
  __FUNCTION_NAME__
}
