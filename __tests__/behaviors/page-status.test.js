const pageStatus = require('../../miniprogram/behaviors/page-status');

describe('behaviors/page-status', () => {
  let context;

  beforeEach(() => {
    context = {
      data: { ...pageStatus.data },
      setData: jest.fn()
    };
  });

  describe('data defaults', () => {
    it('should have loading default to false', () => {
      expect(pageStatus.data.loading).toBe(false);
    });

    it('should have errorMessage default to empty string', () => {
      expect(pageStatus.data.errorMessage).toBe('');
    });

    it('should have emptyMessage default to empty string', () => {
      expect(pageStatus.data.emptyMessage).toBe('');
    });
  });

  describe('setPageLoading', () => {
    it('should call setData with loading true by default', () => {
      pageStatus.methods.setPageLoading.call(context);
      expect(context.setData).toHaveBeenCalledWith({ loading: true });
    });

    it('should call setData with loading false when passed false', () => {
      pageStatus.methods.setPageLoading.call(context, false);
      expect(context.setData).toHaveBeenCalledWith({ loading: false });
    });
  });

  describe('setPageError', () => {
    it('should call setData with errorMessage and loading false', () => {
      pageStatus.methods.setPageError.call(context, 'Something went wrong');
      expect(context.setData).toHaveBeenCalledWith({
        errorMessage: 'Something went wrong',
        loading: false
      });
    });

    it('should default errorMessage to empty string', () => {
      pageStatus.methods.setPageError.call(context);
      expect(context.setData).toHaveBeenCalledWith({
        errorMessage: '',
        loading: false
      });
    });
  });

  describe('clearPageError', () => {
    it('should call setData with empty errorMessage', () => {
      pageStatus.methods.clearPageError.call(context);
      expect(context.setData).toHaveBeenCalledWith({ errorMessage: '' });
    });
  });

  describe('setPageEmpty', () => {
    it('should call setData with emptyMessage', () => {
      pageStatus.methods.setPageEmpty.call(context, 'No data');
      expect(context.setData).toHaveBeenCalledWith({ emptyMessage: 'No data' });
    });

    it('should default emptyMessage to empty string', () => {
      pageStatus.methods.setPageEmpty.call(context);
      expect(context.setData).toHaveBeenCalledWith({ emptyMessage: '' });
    });
  });

  describe('clearPageEmpty', () => {
    it('should call setData with empty emptyMessage', () => {
      pageStatus.methods.clearPageEmpty.call(context);
      expect(context.setData).toHaveBeenCalledWith({ emptyMessage: '' });
    });
  });
});
