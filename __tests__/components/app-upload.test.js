describe('components/app-upload', () => {
  let appUpload;

  beforeEach(() => {
    jest.clearAllMocks();
    global.Component.mockClear();
    require('../../miniprogram/components/app-upload/index');
    appUpload = global.Component.mock.calls[0][0];
  });

  afterEach(() => {
    jest.resetModules();
  });

  describe('properties', () => {
    it('should define files property as Array with empty default', () => {
      expect(appUpload.properties.files.type).toBe(Array);
      expect(appUpload.properties.files.value).toEqual([]);
    });
  });

  describe('methods', () => {
    let context;

    beforeEach(() => {
      context = {
        triggerEvent: jest.fn()
      };
    });

    it('handleChoose should call wx.chooseMedia with correct options', () => {
      appUpload.methods.handleChoose.call(context);

      expect(wx.chooseMedia).toHaveBeenCalledWith(
        expect.objectContaining({
          count: 1,
          mediaType: ['image']
        })
      );
    });

    it('handleChoose should trigger "change" event with file on success', () => {
      wx.chooseMedia.mockImplementation((opts) => {
        opts.success({ tempFiles: [{ tempFilePath: '/tmp/photo.jpg', size: 1024 }] });
      });

      appUpload.methods.handleChoose.call(context);

      expect(context.triggerEvent).toHaveBeenCalledWith('change', {
        file: { tempFilePath: '/tmp/photo.jpg', size: 1024 }
      });
    });
  });
});
