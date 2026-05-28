// NOTE: Replace the path below with the actual relative path to your project's request utility.
// The request utility provides interceptors, auth token injection, and normalized error handling.
var request = require('../../utils/request')

function getProductList(params) {
  return request({
    url: '/api/products',
    data: params
  })
}

function getProductDetail(id) {
  return request({
    url: '/api/products/' + id
  })
}

function searchProducts(keyword, options) {
  var params = Object.assign({ keyword: keyword }, options || {})
  return getProductList(params)
}

function getProductsByCategory(category, options) {
  var params = Object.assign({ category: category }, options || {})
  return getProductList(params)
}

module.exports = {
  getProductList: getProductList,
  getProductDetail: getProductDetail,
  searchProducts: searchProducts,
  getProductsByCategory: getProductsByCategory
}
