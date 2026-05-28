// NOTE: Replace the path below with the actual relative path to your project's request utility.
// The request utility provides interceptors, auth token injection, and normalized error handling.
var request = require('../../utils/request')

function getCart() {
  return request({
    url: '/api/cart'
  })
}

function addToCart(item) {
  return request({
    url: '/api/cart/add',
    method: 'POST',
    data: item
  })
}

function updateCartItem(itemId, quantity) {
  return request({
    url: '/api/cart/update',
    method: 'POST',
    data: { itemId: itemId, quantity: quantity }
  })
}

function removeCartItem(itemId) {
  return request({
    url: '/api/cart/remove',
    method: 'POST',
    data: { itemId: itemId }
  })
}

function clearCart() {
  return request({
    url: '/api/cart/clear',
    method: 'POST'
  })
}

module.exports = {
  getCart: getCart,
  addToCart: addToCart,
  updateCartItem: updateCartItem,
  removeCartItem: removeCartItem,
  clearCart: clearCart
}
