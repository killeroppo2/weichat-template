describe('services/modules/order', () => {
  let orderModule;
  let mockOrderService;
  let apiOrderService;
  let getRuntimeConfig;

  function setupModules(dataSource = 'mock') {
    jest.resetModules();

    getRuntimeConfig = jest.fn().mockReturnValue({
      features: { orderDataSource: dataSource }
    });

    jest.doMock('../../../miniprogram/config/index', () => ({
      getRuntimeConfig
    }));

    mockOrderService = {
      getOrderList: jest.fn().mockResolvedValue({ list: [], total: 0 }),
      createOrder: jest.fn().mockResolvedValue({ id: 'mock-id' }),
      getOrderDetail: jest.fn().mockResolvedValue({ id: '1' }),
      updateOrder: jest.fn().mockResolvedValue({ id: '1' }),
      transitionOrderStatus: jest.fn().mockResolvedValue({ id: '1', status: 'done' })
    };

    apiOrderService = {
      getOrderList: jest.fn().mockResolvedValue({ list: [], total: 0 }),
      createOrder: jest.fn().mockResolvedValue({ id: 'api-id' }),
      getOrderDetail: jest.fn().mockResolvedValue({ id: '2' }),
      updateOrder: jest.fn().mockResolvedValue({ id: '2' }),
      transitionOrderStatus: jest.fn().mockResolvedValue({ id: '2', status: 'done' })
    };

    jest.doMock('../../../miniprogram/services/mock/order', () => mockOrderService);
    jest.doMock('../../../miniprogram/services/api/order', () => apiOrderService);

    orderModule = require('../../../miniprogram/services/modules/order');
  }

  beforeEach(() => {
    jest.clearAllMocks();
    setupModules('mock');
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('when orderDataSource is mock', () => {
    it('getOrderList delegates to mockOrderService', async () => {
      const params = { keyword: 'test' };
      await orderModule.getOrderList(params);
      expect(mockOrderService.getOrderList).toHaveBeenCalledWith(params);
      expect(apiOrderService.getOrderList).not.toHaveBeenCalled();
    });

    it('getOrderList uses empty object default when no params', async () => {
      await orderModule.getOrderList();
      expect(mockOrderService.getOrderList).toHaveBeenCalledWith({});
    });

    it('createOrder delegates to mockOrderService', async () => {
      const data = { name: 'order1' };
      await orderModule.createOrder(data);
      expect(mockOrderService.createOrder).toHaveBeenCalledWith(data);
    });

    it('createOrder uses empty object default when no data', async () => {
      await orderModule.createOrder();
      expect(mockOrderService.createOrder).toHaveBeenCalledWith({});
    });

    it('getOrderDetail delegates to mockOrderService', async () => {
      await orderModule.getOrderDetail('ORD-1');
      expect(mockOrderService.getOrderDetail).toHaveBeenCalledWith('ORD-1');
    });

    it('updateOrder delegates to mockOrderService', async () => {
      await orderModule.updateOrder('ORD-1', { amount: 100 });
      expect(mockOrderService.updateOrder).toHaveBeenCalledWith('ORD-1', { amount: 100 });
    });

    it('updateOrder uses empty object default when no data', async () => {
      await orderModule.updateOrder('ORD-1');
      expect(mockOrderService.updateOrder).toHaveBeenCalledWith('ORD-1', {});
    });

    it('transitionOrderStatus delegates to mockOrderService', async () => {
      await orderModule.transitionOrderStatus('ORD-1', 'pay');
      expect(mockOrderService.transitionOrderStatus).toHaveBeenCalledWith('ORD-1', 'pay');
    });
  });

  describe('when orderDataSource is api', () => {
    beforeEach(() => {
      setupModules('api');
    });

    it('getOrderList delegates to apiOrderService', async () => {
      const params = { status: 'all' };
      await orderModule.getOrderList(params);
      expect(apiOrderService.getOrderList).toHaveBeenCalledWith(params);
      expect(mockOrderService.getOrderList).not.toHaveBeenCalled();
    });

    it('createOrder delegates to apiOrderService', async () => {
      await orderModule.createOrder({ name: 'x' });
      expect(apiOrderService.createOrder).toHaveBeenCalledWith({ name: 'x' });
    });

    it('getOrderDetail delegates to apiOrderService', async () => {
      await orderModule.getOrderDetail('ORD-2');
      expect(apiOrderService.getOrderDetail).toHaveBeenCalledWith('ORD-2');
    });

    it('updateOrder delegates to apiOrderService', async () => {
      await orderModule.updateOrder('ORD-2', { amount: 200 });
      expect(apiOrderService.updateOrder).toHaveBeenCalledWith('ORD-2', { amount: 200 });
    });

    it('transitionOrderStatus delegates to apiOrderService', async () => {
      await orderModule.transitionOrderStatus('ORD-2', 'ship');
      expect(apiOrderService.transitionOrderStatus).toHaveBeenCalledWith('ORD-2', 'ship');
    });
  });
});
