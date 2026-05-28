// NOTE: Replace the path below with the actual relative path to your project's request utility.
// The request utility provides interceptors, auth token injection, and normalized error handling.
var request = require('../../utils/request')

function createPayment(orderId) {
  return request({
    url: '/api/payments/create',
    method: 'POST',
    data: { orderId: orderId }
  })
}

function requestWxPay(paymentInfo) {
  return new Promise(function (resolve, reject) {
    wx.requestPayment({
      timeStamp: paymentInfo.timeStamp,
      nonceStr: paymentInfo.nonceStr,
      package: paymentInfo.package,
      signType: paymentInfo.signType || 'MD5',
      paySign: paymentInfo.paySign,
      success: function (res) {
        resolve(res)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

function getPaymentStatus(orderId) {
  return request({
    url: '/api/payments/status?orderId=' + orderId
  })
}

module.exports = {
  createPayment: createPayment,
  requestWxPay: requestWxPay,
  getPaymentStatus: getPaymentStatus
}
