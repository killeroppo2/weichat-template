const mockOrder = require('../../miniprogram/services/mock/order');

describe('services/mock/order', () => {
  describe('getOrderList', () => {
    it('returns all fixtures when no filters applied', async () => {
      const result = await mockOrder.getOrderList();
      expect(result.list.length).toBe(3);
      expect(result.total).toBe(3);
    });

    it('filters by keyword matching customerName', async () => {
      const result = await mockOrder.getOrderList({ keyword: '星河' });
      expect(result.list.length).toBe(1);
      expect(result.list[0].customerName).toBe('星河贸易');
    });

    it('filters by keyword matching id', async () => {
      const result = await mockOrder.getOrderList({ keyword: 'ORD-1002' });
      expect(result.list.length).toBe(1);
      expect(result.list[0].id).toBe('ORD-1002');
    });

    it('filters by status', async () => {
      const result = await mockOrder.getOrderList({ status: '已完成' });
      expect(result.list.length).toBe(1);
      expect(result.list[0].status).toBe('已完成');
    });

    it('returns all when status is 全部', async () => {
      const result = await mockOrder.getOrderList({ status: '全部' });
      expect(result.total).toBe(3);
    });

    it('applies pagination correctly', async () => {
      const result = await mockOrder.getOrderList({ page: 1, pageSize: 2 });
      expect(result.list.length).toBe(2);
      expect(result.total).toBe(3);
    });

    it('returns second page correctly', async () => {
      const result = await mockOrder.getOrderList({ page: 2, pageSize: 2 });
      expect(result.list.length).toBe(1);
      expect(result.total).toBe(3);
    });

    it('returns empty list for page beyond range', async () => {
      const result = await mockOrder.getOrderList({ page: 10, pageSize: 10 });
      expect(result.list.length).toBe(0);
      expect(result.total).toBe(3);
    });
  });

  describe('createOrder', () => {
    it('returns object with generated id starting with ORD-', async () => {
      const result = await mockOrder.createOrder({ customerName: 'Test' });
      expect(result.id).toMatch(/^ORD-/);
      expect(result.customerName).toBe('Test');
    });

    it('includes provided data in the returned object', async () => {
      const data = { amount: '500.00', remark: 'urgent' };
      const result = await mockOrder.createOrder(data);
      expect(result.amount).toBe('500.00');
      expect(result.remark).toBe('urgent');
    });
  });

  describe('getOrderDetail', () => {
    it('returns correct fixture by id', async () => {
      const result = await mockOrder.getOrderDetail('ORD-1001');
      expect(result).not.toBeNull();
      expect(result.id).toBe('ORD-1001');
      expect(result.customerName).toBe('星河贸易');
    });

    it('returns null for unknown id', async () => {
      const result = await mockOrder.getOrderDetail('ORD-9999');
      expect(result).toBeNull();
    });
  });

  describe('updateOrder', () => {
    it('returns merged object with id and data', async () => {
      const result = await mockOrder.updateOrder('ORD-1001', { amount: '999.00' });
      expect(result.id).toBe('ORD-1001');
      expect(result.amount).toBe('999.00');
    });
  });

  describe('transitionOrderStatus', () => {
    it('pay transitions to PENDING_SHIPMENT', async () => {
      const result = await mockOrder.transitionOrderStatus('ORD-1001', 'pay');
      expect(result.status).toBe('待发货');
    });

    it('ship transitions to COMPLETED', async () => {
      const result = await mockOrder.transitionOrderStatus('ORD-1003', 'ship');
      expect(result.status).toBe('已完成');
    });

    it('cancel transitions to CANCELLED', async () => {
      const result = await mockOrder.transitionOrderStatus('ORD-1001', 'cancel');
      expect(result.status).toBe('已取消');
    });

    it('complete transitions to COMPLETED', async () => {
      const result = await mockOrder.transitionOrderStatus('ORD-1003', 'complete');
      expect(result.status).toBe('已完成');
    });

    it('returns null for unknown id', async () => {
      const result = await mockOrder.transitionOrderStatus('ORD-9999', 'pay');
      expect(result).toBeNull();
    });

    it('keeps current status for unknown action', async () => {
      const result = await mockOrder.transitionOrderStatus('ORD-1001', 'unknown');
      expect(result.status).toBe('待支付');
    });
  });
});
