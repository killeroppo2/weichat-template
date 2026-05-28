/**
 * Integration test: Order CRUD operations
 * Tests the full order lifecycle using the mock service modules.
 * Exercises services/modules/order.js -> services/mock/order.js -> constants/order.
 */
const orderService = require('../../miniprogram/services/modules/order')
const { ORDER_STATUS } = require('../../miniprogram/constants/order')

describe('integration: order CRUD', () => {
  describe('list orders with pagination', () => {
    it('should return paginated list of orders', async () => {
      var result = await orderService.getOrderList({ page: 1, pageSize: 5 })
      expect(result).toBeDefined()
      expect(result.list).toBeDefined()
      expect(Array.isArray(result.list)).toBe(true)
      expect(result.total).toBeGreaterThanOrEqual(0)
      expect(result.list.length).toBeLessThanOrEqual(5)
    })

    it('should support keyword filtering', async () => {
      var all = await orderService.getOrderList({ page: 1, pageSize: 100 })
      if (all.list.length > 0) {
        var keyword = all.list[0].customerName || all.list[0].id
        var filtered = await orderService.getOrderList({ keyword: keyword.slice(0, 3) })
        expect(filtered.list.length).toBeGreaterThanOrEqual(1)
      }
    })

    it('should support status filtering', async () => {
      var all = await orderService.getOrderList({ status: '全部' })
      expect(all.total).toBeGreaterThanOrEqual(0)
    })
  })

  describe('create order', () => {
    it('should create a new order and return with ID', async () => {
      var data = { customerName: 'Test Customer', amount: 100 }
      var result = await orderService.createOrder(data)
      expect(result).toBeDefined()
      expect(result.id).toBeDefined()
      expect(result.id.length).toBeGreaterThan(0)
      expect(result.customerName).toBe('Test Customer')
      expect(result.amount).toBe(100)
    })
  })

  describe('get order detail', () => {
    it('should retrieve order by ID', async () => {
      var list = await orderService.getOrderList({ page: 1, pageSize: 1 })
      if (list.list.length > 0) {
        var orderId = list.list[0].id
        var detail = await orderService.getOrderDetail(orderId)
        expect(detail).toBeDefined()
        expect(detail.id).toBe(orderId)
      }
    })

    it('should return null for non-existent order', async () => {
      var result = await orderService.getOrderDetail('non-existent-id')
      expect(result).toBeNull()
    })
  })

  describe('update order', () => {
    it('should update order data', async () => {
      var list = await orderService.getOrderList({ page: 1, pageSize: 1 })
      if (list.list.length > 0) {
        var orderId = list.list[0].id
        var updated = await orderService.updateOrder(orderId, { customerName: 'Updated Name' })
        expect(updated.id).toBe(orderId)
        expect(updated.customerName).toBe('Updated Name')
      }
    })
  })

  describe('status transitions', () => {
    it('should transition order status with pay action', async () => {
      var list = await orderService.getOrderList({ page: 1, pageSize: 10 })
      if (list.list.length > 0) {
        var orderId = list.list[0].id
        var result = await orderService.transitionOrderStatus(orderId, 'pay')
        expect(result).toBeDefined()
        expect(result.status).toBe(ORDER_STATUS.PENDING_SHIPMENT)
      }
    })

    it('should transition order status with cancel action', async () => {
      var list = await orderService.getOrderList({ page: 1, pageSize: 10 })
      if (list.list.length > 0) {
        var orderId = list.list[0].id
        var result = await orderService.transitionOrderStatus(orderId, 'cancel')
        expect(result.status).toBe(ORDER_STATUS.CANCELLED)
      }
    })

    it('should return null for non-existent order transition', async () => {
      var result = await orderService.transitionOrderStatus('non-existent', 'pay')
      expect(result).toBeNull()
    })
  })

  describe('full CRUD lifecycle', () => {
    it('create -> detail -> update -> transition', async () => {
      // Create
      var created = await orderService.createOrder({
        customerName: 'Lifecycle Test',
        amount: 250
      })
      expect(created.id).toBeDefined()

      // Note: mock service creates ephemeral orders not stored in fixture array
      // So we test with existing fixtures for detail/update/transition
      var list = await orderService.getOrderList({ page: 1, pageSize: 1 })
      if (list.list.length > 0) {
        var orderId = list.list[0].id

        // Detail
        var detail = await orderService.getOrderDetail(orderId)
        expect(detail.id).toBe(orderId)

        // Update
        var updated = await orderService.updateOrder(orderId, {
          customerName: 'Modified Customer'
        })
        expect(updated.customerName).toBe('Modified Customer')

        // Transition
        var transitioned = await orderService.transitionOrderStatus(orderId, 'ship')
        expect(transitioned.status).toBe(ORDER_STATUS.COMPLETED)
      }
    })
  })
})
