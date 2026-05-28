jest.mock('../../miniprogram/utils/cloud', () => ({
  callFunction: jest.fn().mockResolvedValue({ result: { openid: 'test' } })
}));

jest.mock('../../miniprogram/utils/request', () => ({
  request: jest.fn().mockResolvedValue({})
}));

const services = require('../../miniprogram/services/index');

describe('services/index (barrel export)', () => {
  it('exports userService', () => {
    expect(services.userService).toBeDefined();
  });

  it('exports exampleService', () => {
    expect(services.exampleService).toBeDefined();
  });

  it('exports orderService', () => {
    expect(services.orderService).toBeDefined();
  });

  it('userService has expected functions', () => {
    expect(typeof services.userService.fetchUserSession).toBe('function');
    expect(typeof services.userService.ensureUserSession).toBe('function');
    expect(typeof services.userService.getCachedUserSession).toBe('function');
    expect(typeof services.userService.cacheUserSession).toBe('function');
    expect(typeof services.userService.clearUserSession).toBe('function');
  });

  it('exampleService has getExampleList', () => {
    expect(typeof services.exampleService.getExampleList).toBe('function');
  });

  it('orderService has expected functions', () => {
    expect(typeof services.orderService.getOrderList).toBe('function');
    expect(typeof services.orderService.createOrder).toBe('function');
    expect(typeof services.orderService.getOrderDetail).toBe('function');
    expect(typeof services.orderService.updateOrder).toBe('function');
    expect(typeof services.orderService.transitionOrderStatus).toBe('function');
  });
});
