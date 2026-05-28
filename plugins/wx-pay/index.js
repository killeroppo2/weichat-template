/**
 * @file WeChat payment plugin - payment flow skeleton.
 * Hooks into onRequest to tag payment-related requests.
 * Provides createOrder, queryOrder, closeOrder stubs.
 */

const wxPayPlugin = {
  name: 'wx-pay',

  install: function (context, options) {
    var apiPrefix = (options && options.apiPrefix) || '/api/pay'

    context.hook('onRequest', function (requestConfig) {
      var url = requestConfig && requestConfig.url
      if (url && url.indexOf(apiPrefix) === 0) {
        return Object.assign({}, requestConfig, { isPayment: true })
      }
      return requestConfig
    })

    wxPayPlugin.createOrder = function (orderData) {
      return {
        status: 'pending',
        orderId: 'order_' + Date.now(),
        data: orderData || {}
      }
    }

    wxPayPlugin.queryOrder = function (orderId) {
      return {
        status: 'pending',
        orderId: orderId || null
      }
    }

    wxPayPlugin.closeOrder = function (orderId) {
      return {
        status: 'closed',
        orderId: orderId || null
      }
    }
  }
}

module.exports = { wxPayPlugin }
