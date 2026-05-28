function getProductList(params) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/products',
      data: params,
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

function getProductDetail(id) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/products/' + id,
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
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
