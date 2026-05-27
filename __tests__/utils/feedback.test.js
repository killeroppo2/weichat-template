describe('utils/feedback', () => {
  const feedback = require('../../miniprogram/utils/feedback');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('showSuccess', () => {
    it('calls wx.showToast with success icon and default title', () => {
      feedback.showSuccess();
      expect(wx.showToast).toHaveBeenCalledWith({
        title: '操作成功',
        icon: 'success'
      });
    });

    it('calls wx.showToast with custom title', () => {
      feedback.showSuccess('Done');
      expect(wx.showToast).toHaveBeenCalledWith({
        title: 'Done',
        icon: 'success'
      });
    });
  });

  describe('showError', () => {
    it('calls wx.showToast with none icon and default title', () => {
      feedback.showError();
      expect(wx.showToast).toHaveBeenCalledWith({
        title: '操作失败',
        icon: 'none'
      });
    });

    it('calls wx.showToast with custom title', () => {
      feedback.showError('Failed');
      expect(wx.showToast).toHaveBeenCalledWith({
        title: 'Failed',
        icon: 'none'
      });
    });
  });

  describe('showLoading', () => {
    it('calls wx.showLoading with default title and mask', () => {
      feedback.showLoading();
      expect(wx.showLoading).toHaveBeenCalledWith({
        title: '加载中...',
        mask: true
      });
    });

    it('calls wx.showLoading with custom title', () => {
      feedback.showLoading('Please wait');
      expect(wx.showLoading).toHaveBeenCalledWith({
        title: 'Please wait',
        mask: true
      });
    });
  });

  describe('hideLoading', () => {
    it('calls wx.hideLoading', () => {
      feedback.hideLoading();
      expect(wx.hideLoading).toHaveBeenCalled();
    });
  });

  describe('confirm', () => {
    it('resolves with true when user confirms', async () => {
      wx.showModal.mockImplementation((opts) => {
        opts.success({ confirm: true });
      });
      const result = await feedback.confirm({ title: 'Delete?', content: 'Are you sure?' });
      expect(result).toBe(true);
      expect(wx.showModal).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Delete?',
          content: 'Are you sure?'
        })
      );
    });

    it('resolves with false when user cancels', async () => {
      wx.showModal.mockImplementation((opts) => {
        opts.success({ confirm: false });
      });
      const result = await feedback.confirm();
      expect(result).toBe(false);
    });

    it('rejects when showModal fails', async () => {
      const error = new Error('modal error');
      wx.showModal.mockImplementation((opts) => {
        opts.fail(error);
      });
      await expect(feedback.confirm()).rejects.toEqual(error);
    });

    it('uses default options', async () => {
      wx.showModal.mockImplementation((opts) => {
        opts.success({ confirm: true });
      });
      await feedback.confirm();
      expect(wx.showModal).toHaveBeenCalledWith(
        expect.objectContaining({
          title: '提示',
          content: '确认执行当前操作吗？',
          confirmText: '确认',
          cancelText: '取消'
        })
      );
    });
  });
});
