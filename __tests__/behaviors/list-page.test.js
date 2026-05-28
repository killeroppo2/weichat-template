const listPage = require('../../miniprogram/behaviors/list-page');

describe('behaviors/list-page', () => {
  let context;

  beforeEach(() => {
    context = {
      data: {
        list: [],
        pagination: {
          page: 1,
          pageSize: 10,
          total: 0,
          finished: false
        },
        refreshing: false
      },
      setData: jest.fn()
    };
  });

  describe('data defaults', () => {
    it('should have list default to empty array', () => {
      expect(listPage.data.list).toEqual([]);
    });

    it('should have pagination defaults', () => {
      expect(listPage.data.pagination).toEqual({
        page: 1,
        pageSize: 10,
        total: 0,
        finished: false
      });
    });

    it('should have refreshing default to false', () => {
      expect(listPage.data.refreshing).toBe(false);
    });
  });

  describe('resetListState', () => {
    it('should reset list to empty array and pagination to defaults', () => {
      context.data.list = [{ id: 1 }, { id: 2 }];
      context.data.pagination = { page: 3, pageSize: 10, total: 25, finished: false };

      listPage.methods.resetListState.call(context);

      expect(context.setData).toHaveBeenCalledWith({
        list: [],
        pagination: {
          page: 1,
          pageSize: 10,
          total: 0,
          finished: false
        }
      });
    });
  });

  describe('appendList', () => {
    it('should concatenate items to existing list', () => {
      context.data.list = [{ id: 1 }];
      const newItems = [{ id: 2 }, { id: 3 }];

      listPage.methods.appendList.call(context, newItems, 20);

      const callArg = context.setData.mock.calls[0][0];
      expect(callArg.list).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]);
    });

    it('should increment page by 1', () => {
      context.data.pagination.page = 2;

      listPage.methods.appendList.call(context, [{}, {}, {}], 20);

      const callArg = context.setData.mock.calls[0][0];
      expect(callArg.pagination.page).toBe(3);
    });

    it('should set total from parameter', () => {
      listPage.methods.appendList.call(context, [{}], 50);

      const callArg = context.setData.mock.calls[0][0];
      expect(callArg.pagination.total).toBe(50);
    });

    it('should set finished=true when items.length < pageSize', () => {
      context.data.pagination.pageSize = 10;
      const items = [{ id: 1 }, { id: 2 }]; // 2 < 10

      listPage.methods.appendList.call(context, items, 100);

      const callArg = context.setData.mock.calls[0][0];
      expect(callArg.pagination.finished).toBe(true);
    });

    it('should set finished=true when nextList.length >= total', () => {
      context.data.list = [{ id: 1 }, { id: 2 }, { id: 3 }];
      context.data.pagination.pageSize = 10;
      const items = Array(10).fill({ id: 99 }); // 10 items, not less than pageSize
      // nextList = 3 + 10 = 13, total = 13

      listPage.methods.appendList.call(context, items, 13);

      const callArg = context.setData.mock.calls[0][0];
      expect(callArg.pagination.finished).toBe(true);
    });

    it('should set finished=false when items.length >= pageSize and nextList.length < total', () => {
      context.data.list = [];
      context.data.pagination.pageSize = 10;
      const items = Array(10).fill({ id: 1 }); // 10 items, not less than pageSize

      listPage.methods.appendList.call(context, items, 100); // nextList=10 < total=100

      const callArg = context.setData.mock.calls[0][0];
      expect(callArg.pagination.finished).toBe(false);
    });

    it('should default items to empty array and total to 0', () => {
      listPage.methods.appendList.call(context);

      const callArg = context.setData.mock.calls[0][0];
      expect(callArg.list).toEqual([]);
      expect(callArg.pagination.total).toBe(0);
      expect(callArg.pagination.finished).toBe(true); // 0 items < pageSize
    });
  });

  describe('setRefreshing', () => {
    it('should set refreshing to true by default', () => {
      listPage.methods.setRefreshing.call(context);
      expect(context.setData).toHaveBeenCalledWith({ refreshing: true });
    });

    it('should set refreshing to false when passed false', () => {
      listPage.methods.setRefreshing.call(context, false);
      expect(context.setData).toHaveBeenCalledWith({ refreshing: false });
    });
  });
});
