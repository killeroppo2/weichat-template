// NOTE: Replace the path below with the actual relative path to your project's request utility.
// The request utility provides interceptors, auth token injection, and normalized error handling.
var request = require('../../utils/request')

function getAvailableDates(year, month) {
  return request({
    url: '/api/schedule/available-dates',
    data: { year: year, month: month }
  })
}

function getTimeSlots(date) {
  return request({
    url: '/api/schedule/time-slots',
    data: { date: date }
  })
}

function checkAvailability(date, time) {
  return request({
    url: '/api/schedule/check',
    data: { date: date, time: time }
  })
}

module.exports = {
  getAvailableDates: getAvailableDates,
  getTimeSlots: getTimeSlots,
  checkAvailability: checkAvailability
}
