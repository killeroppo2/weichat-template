describe('services/api/order', () => {
  let apiOrder;
  let request;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();

    request = jest.fn().mockResolvedValue({ data: {} });

    jest.doMock('../../miniprogram/utils/request', () => ({
      request
    }));

    apiOrder = require('../../miniprogram/services/api/order');
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('getOrderList', () => {
    it('calls request with correct url, method, data, and withAuth', () => {
      const params = { keyword: 'test', page: 1 };
      apiOrder.getOrderList(params);

      expect(request).toHaveBeenCalledWith({
        url: '/order/list',
        method: 'GET',
        data: params,
        withAuth: true
      });
    });

    it('passes empty object as data when no params', () => {
      apiOrder.getOrderList();

      expect(request).toHaveBeenCalledWith({
        url: '/order/list',
        method: 'GET',
        data: {},
        withAuth: true
      });
    });
  });

  describe('createOrder', () => {
    it('calls request with POST method and provided data', () => {
      const data = { customerName: 'Test', amount: '100' };
      apiOrder.createOrder(data);

      expect(request).toHaveBeenCalledWith({
        url: '/order/create',
        method: 'POST',
        data,
        withAuth: true
      });
    });

    it('passes empty object as data when no data provided', () => {
      apiOrder.createOrder();

      expect(request).toHaveBeenCalledWith({
        url: '/order/create',
        method: 'POST',
        data: {},
        withAuth: true
      });
    });
  });

  describe('getOrderDetail', () => {
    it('calls request with correct URL containing id', () => {
      apiOrder.getOrderDetail('ORD-123');

      expect(request).toHaveBeenCalledWith({
        url: '/order/detail/ORD-123',
        method: 'GET',
        withAuth: true
      });
    });
  });

  describe('updateOrder', () => {
    it('calls request with POST method and correct URL containing id', () => {
      const data = { amount: '500' };
      apiOrder.updateOrder('ORD-456', data);

      expect(request).toHaveBeenCalledWith({
        url: '/order/update/ORD-456',
        method: 'POST',
        data,
        withAuth: true
      });
    });

    it('passes empty object as data when no data provided', () => {
      apiOrder.updateOrder('ORD-456');

      expect(request).toHaveBeenCalledWith({
        url: '/order/update/ORD-456',
        method: 'POST',
        data: {},
        withAuth: true
      });
    });
  });

  describe('transitionOrderStatus', () => {
    it('calls request with POST method and action in data', () => {
      apiOrder.transitionOrderStatus('ORD-789', 'pay');

      expect(request).toHaveBeenCalledWith({
        url: '/order/action/ORD-789',
        method: 'POST',
        data: { action: 'pay' },
        withAuth: true
      });
    });
  });
});
