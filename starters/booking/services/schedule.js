function getAvailableDates(year, month) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/schedule/available-dates',
      data: { year: year, month: month },
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

function getTimeSlots(date) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/schedule/time-slots',
      data: { date: date },
      success: function (res) {
        resolve(res.data)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

function checkAvailability(date, time) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: '/api/schedule/check',
      data: { date: date, time: time },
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
  getAvailableDates: getAvailableDates,
  getTimeSlots: getTimeSlots,
  checkAvailability: checkAvailability
}
