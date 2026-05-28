const { createPluginSystem } = require('../../miniprogram/core/plugin')
const { wxPayPlugin } = require('../../plugins/wx-pay')

describe('plugins/wx-pay', () => {
  let pluginSystem

  beforeEach(() => {
    pluginSystem = createPluginSystem()
    delete wxPayPlugin.createOrder
    delete wxPayPlugin.queryOrder
    delete wxPayPlugin.closeOrder
  })

  it('should have correct name', () => {
    expect(wxPayPlugin.name).toBe('wx-pay')
  })

  it('should register onRequest hook', () => {
    pluginSystem.register(wxPayPlugin)
    var handlers = pluginSystem.getHookHandlers('onRequest')
    expect(handlers.length).toBe(1)
  })

  it('should tag payment requests with isPayment flag', () => {
    pluginSystem.register(wxPayPlugin, { apiPrefix: '/api/pay' })
    var results = pluginSystem.hook('onRequest', { url: '/api/pay/create', method: 'POST' })
    expect(results[0].isPayment).toBe(true)
  })

  it('should not tag non-payment requests', () => {
    pluginSystem.register(wxPayPlugin, { apiPrefix: '/api/pay' })
    var results = pluginSystem.hook('onRequest', { url: '/api/users', method: 'GET' })
    expect(results[0].isPayment).toBeUndefined()
  })

  describe('createOrder', () => {
    beforeEach(() => {
      pluginSystem.register(wxPayPlugin)
    })

    it('should return order with pending status', () => {
      var order = wxPayPlugin.createOrder({ amount: 100 })
      expect(order.status).toBe('pending')
      expect(order.data).toEqual({ amount: 100 })
    })

    it('should return order with orderId', () => {
      var order = wxPayPlugin.createOrder()
      expect(order.orderId).toMatch(/^order_/)
    })
  })

  describe('queryOrder', () => {
    beforeEach(() => {
      pluginSystem.register(wxPayPlugin)
    })

    it('should return order status by id', () => {
      var result = wxPayPlugin.queryOrder('order_123')
      expect(result.orderId).toBe('order_123')
      expect(result.status).toBe('pending')
    })
  })

  describe('closeOrder', () => {
    beforeEach(() => {
      pluginSystem.register(wxPayPlugin)
    })

    it('should return closed status', () => {
      var result = wxPayPlugin.closeOrder('order_123')
      expect(result.orderId).toBe('order_123')
      expect(result.status).toBe('closed')
    })
  })
})
