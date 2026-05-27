const { request } = require('../../utils/request')

function getExampleList(params = {}) {
  return request({
    url: '/example/list',
    method: 'GET',
    data: params,
    withAuth: true
  })
}

module.exports = {
  getExampleList
}
