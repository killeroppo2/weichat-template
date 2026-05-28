function createPayment(orderId) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/payments/create',
      method: 'POST',
      data: { orderId: orderId },
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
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
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/payments/status?orderId=' + orderId,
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
  createPayment: createPayment,
  requestWxPay: requestWxPay,
  getPaymentStatus: getPaymentStatus
}
