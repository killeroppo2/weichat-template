function getCart() {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/cart',
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

function addToCart(item) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/cart/add',
      method: 'POST',
      data: item,
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

function updateCartItem(itemId, quantity) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/cart/update',
      method: 'POST',
      data: { itemId: itemId, quantity: quantity },
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

function removeCartItem(itemId) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/cart/remove',
      method: 'POST',
      data: { itemId: itemId },
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

function clearCart() {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/cart/clear',
      method: 'POST',
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

module.exports = {
  getCart: getCart,
  addToCart: addToCart,
  updateCartItem: updateCartItem,
  removeCartItem: removeCartItem,
  clearCart: clearCart
}
