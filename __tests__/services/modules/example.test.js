jest.mock('../../../miniprogram/utils/request', () => ({
  request: jest.fn().mockResolvedValue({ data: [] })
}));

const { getExampleList } = require('../../../miniprogram/services/modules/example');
const { request } = require('../../../miniprogram/utils/request');

describe('services/modules/example', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls request with correct options using default params', () => {
    getExampleList();
    expect(request).toHaveBeenCalledWith({
      url: '/example/list',
      method: 'GET',
      data: {},
      withAuth: true
    });
  });

  it('calls request with custom params', () => {
    const params = { page: 1, size: 10 };
    getExampleList(params);
    expect(request).toHaveBeenCalledWith({
      url: '/example/list',
      method: 'GET',
      data: params,
      withAuth: true
    });
  });

  it('returns the result from request', async () => {
    const mockResult = { data: [{ id: 1 }], total: 1 };
    request.mockResolvedValue(mockResult);
    const result = await getExampleList({ keyword: 'test' });
    expect(result).toEqual(mockResult);
  });
});
