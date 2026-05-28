const {
  ORDER_STATUS,
  ORDER_ACTION,
  ORDER_STATUS_FLOW,
  ORDER_ACTION_LABEL
} = require('../../miniprogram/constants/order');

describe('constants/order', () => {
  describe('ORDER_STATUS', () => {
    it('should have PENDING_PAYMENT status', () => {
      expect(ORDER_STATUS.PENDING_PAYMENT).toBe('待支付');
    });

    it('should have PENDING_SHIPMENT status', () => {
      expect(ORDER_STATUS.PENDING_SHIPMENT).toBe('待发货');
    });

    it('should have COMPLETED status', () => {
      expect(ORDER_STATUS.COMPLETED).toBe('已完成');
    });

    it('should have CANCELLED status', () => {
      expect(ORDER_STATUS.CANCELLED).toBe('已取消');
    });
  });

  describe('ORDER_ACTION', () => {
    it('should have PAY action', () => {
      expect(ORDER_ACTION.PAY).toBe('pay');
    });

    it('should have SHIP action', () => {
      expect(ORDER_ACTION.SHIP).toBe('ship');
    });

    it('should have COMPLETE action', () => {
      expect(ORDER_ACTION.COMPLETE).toBe('complete');
    });

    it('should have CANCEL action', () => {
      expect(ORDER_ACTION.CANCEL).toBe('cancel');
    });

    it('should have EDIT action', () => {
      expect(ORDER_ACTION.EDIT).toBe('edit');
    });
  });

  describe('ORDER_STATUS_FLOW', () => {
    it('should define actions for PENDING_PAYMENT', () => {
      const actions = ORDER_STATUS_FLOW[ORDER_STATUS.PENDING_PAYMENT];
      expect(actions).toContain(ORDER_ACTION.PAY);
      expect(actions).toContain(ORDER_ACTION.CANCEL);
      expect(actions).toContain(ORDER_ACTION.EDIT);
    });

    it('should define actions for PENDING_SHIPMENT', () => {
      const actions = ORDER_STATUS_FLOW[ORDER_STATUS.PENDING_SHIPMENT];
      expect(actions).toContain(ORDER_ACTION.SHIP);
      expect(actions).toContain(ORDER_ACTION.CANCEL);
      expect(actions).toContain(ORDER_ACTION.EDIT);
    });

    it('should have empty actions for COMPLETED', () => {
      expect(ORDER_STATUS_FLOW[ORDER_STATUS.COMPLETED]).toEqual([]);
    });

    it('should have empty actions for CANCELLED', () => {
      expect(ORDER_STATUS_FLOW[ORDER_STATUS.CANCELLED]).toEqual([]);
    });
  });

  describe('ORDER_ACTION_LABEL', () => {
    it('should have label for PAY action', () => {
      expect(ORDER_ACTION_LABEL[ORDER_ACTION.PAY]).toBe('标记已支付');
    });

    it('should have label for SHIP action', () => {
      expect(ORDER_ACTION_LABEL[ORDER_ACTION.SHIP]).toBe('标记已发货');
    });

    it('should have label for COMPLETE action', () => {
      expect(ORDER_ACTION_LABEL[ORDER_ACTION.COMPLETE]).toBe('标记已完成');
    });

    it('should have label for CANCEL action', () => {
      expect(ORDER_ACTION_LABEL[ORDER_ACTION.CANCEL]).toBe('取消订单');
    });

    it('should have label for EDIT action', () => {
      expect(ORDER_ACTION_LABEL[ORDER_ACTION.EDIT]).toBe('编辑订单');
    });
  });
});
