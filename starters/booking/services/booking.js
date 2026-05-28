function getBookingList(params) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/bookings',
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

function getBookingDetail(id) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/bookings/' + id,
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

function createBooking(data) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/bookings',
      method: 'POST',
      data: data,
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

function cancelBooking(id) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/bookings/' + id + '/cancel',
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
  getBookingList: getBookingList,
  getBookingDetail: getBookingDetail,
  createBooking: createBooking,
  cancelBooking: cancelBooking
}
