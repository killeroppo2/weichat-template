const { createPagination, normalizeListResponse } = require('../../miniprogram/utils/list');

describe('utils/list', () => {
  describe('createPagination', () => {
    it('returns default page=1 and pageSize=10 when no params', () => {
      const result = createPagination();
      expect(result).toEqual({ page: 1, pageSize: 10 });
    });

    it('returns default page=1 and pageSize=10 when empty object', () => {
      const result = createPagination({});
      expect(result).toEqual({ page: 1, pageSize: 10 });
    });

    it('uses provided page and pageSize', () => {
      const result = createPagination({ page: 3, pageSize: 20 });
      expect(result).toEqual({ page: 3, pageSize: 20 });
    });

    it('uses provided page with default pageSize', () => {
      const result = createPagination({ page: 2 });
      expect(result).toEqual({ page: 2, pageSize: 10 });
    });

    it('uses provided pageSize with default page', () => {
      const result = createPagination({ pageSize: 5 });
      expect(result).toEqual({ page: 1, pageSize: 5 });
    });
  });

  describe('normalizeListResponse', () => {
    it('returns default list=[] and total=0 when no params', () => {
      const result = normalizeListResponse();
      expect(result).toEqual({ list: [], total: 0 });
    });

    it('returns default list=[] and total=0 when empty object', () => {
      const result = normalizeListResponse({});
      expect(result).toEqual({ list: [], total: 0 });
    });

    it('uses provided list and total', () => {
      const items = [{ id: 1 }, { id: 2 }];
      const result = normalizeListResponse({ list: items, total: 2 });
      expect(result).toEqual({ list: items, total: 2 });
    });

    it('uses provided list with default total', () => {
      const items = [{ id: 1 }];
      const result = normalizeListResponse({ list: items });
      expect(result).toEqual({ list: items, total: 0 });
    });

    it('uses provided total with default list', () => {
      const result = normalizeListResponse({ total: 5 });
      expect(result).toEqual({ list: [], total: 5 });
    });
  });
});
