// NOTE: Replace the path below with the actual relative path to your project's request utility.
// The request utility provides interceptors, auth token injection, and normalized error handling.
var request = require('../../utils/request')

function getBookingList(params) {
  return request({
    url: '/api/bookings',
    data: params
  })
}

function getBookingDetail(id) {
  return request({
    url: '/api/bookings/' + id
  })
}

function createBooking(data) {
  return request({
    url: '/api/bookings',
    method: 'POST',
    data: data
  })
}

function cancelBooking(id) {
  return request({
    url: '/api/bookings/' + id + '/cancel',
    method: 'POST'
  })
}

module.exports = {
  getBookingList: getBookingList,
  getBookingDetail: getBookingDetail,
  createBooking: createBooking,
  cancelBooking: cancelBooking
}
