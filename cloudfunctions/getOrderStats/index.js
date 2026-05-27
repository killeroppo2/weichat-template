const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

exports.main = async () => {
  return {
    totalOrders: 128,
    pendingPayment: 18,
    pendingShipment: 9,
    completed: 101
  }
}
