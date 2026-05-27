jest.mock('../../miniprogram/config/index', () => ({
  getRuntimeConfig: jest.fn()
}));

const config = require('../../miniprogram/config/index');
const { mockUploadFile, cloudUploadFile, uploadFile } = require('../../miniprogram/utils/upload');

describe('utils/upload', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    config.getRuntimeConfig.mockReturnValue({
      features: { uploadProvider: 'mock' }
    });
  });

  describe('mockUploadFile', () => {
    it('resolves with url from tempFilePath and name from file', async () => {
      const file = { tempFilePath: '/tmp/photo.jpg', name: 'photo.jpg' };
      const result = await mockUploadFile(file);
      expect(result).toEqual({ url: '/tmp/photo.jpg', name: 'photo.jpg' });
    });

    it('defaults url to empty string when no tempFilePath', async () => {
      const file = { name: 'doc.pdf' };
      const result = await mockUploadFile(file);
      expect(result).toEqual({ url: '', name: 'doc.pdf' });
    });

    it('defaults name to image.jpg when no name provided', async () => {
      const file = { tempFilePath: '/tmp/file.png' };
      const result = await mockUploadFile(file);
      expect(result).toEqual({ url: '/tmp/file.png', name: 'image.jpg' });
    });
  });

  describe('cloudUploadFile', () => {
    it('calls wx.cloud.uploadFile and returns url/name from response', async () => {
      wx.cloud.uploadFile.mockResolvedValue({ fileID: 'cloud://env/uploads/file.jpg' });
      const file = { tempFilePath: '/tmp/test.jpg', name: 'test.jpg' };
      const result = await cloudUploadFile(file);
      expect(wx.cloud.uploadFile).toHaveBeenCalledWith(
        expect.objectContaining({
          cloudPath: expect.stringContaining('test.jpg'),
          filePath: '/tmp/test.jpg'
        })
      );
      expect(result).toEqual({ url: 'cloud://env/uploads/file.jpg', name: 'test.jpg' });
    });

    it('defaults name to image.jpg when file has no name', async () => {
      wx.cloud.uploadFile.mockResolvedValue({ fileID: 'cloud://env/uploads/img.jpg' });
      const file = { tempFilePath: '/tmp/anon.jpg' };
      const result = await cloudUploadFile(file);
      expect(result.name).toBe('image.jpg');
      expect(wx.cloud.uploadFile).toHaveBeenCalledWith(
        expect.objectContaining({
          cloudPath: expect.stringContaining('image.jpg')
        })
      );
    });
  });

  describe('uploadFile', () => {
    it('dispatches to mockUploadFile when uploadProvider is mock', async () => {
      config.getRuntimeConfig.mockReturnValue({
        features: { uploadProvider: 'mock' }
      });
      const file = { tempFilePath: '/tmp/a.jpg', name: 'a.jpg' };
      const result = await uploadFile(file);
      expect(result).toEqual({ url: '/tmp/a.jpg', name: 'a.jpg' });
      expect(wx.cloud.uploadFile).not.toHaveBeenCalled();
    });

    it('dispatches to cloudUploadFile when uploadProvider is cloud and wx.cloud exists', async () => {
      config.getRuntimeConfig.mockReturnValue({
        features: { uploadProvider: 'cloud' }
      });
      wx.cloud.uploadFile.mockResolvedValue({ fileID: 'cloud://file123' });
      const file = { tempFilePath: '/tmp/b.jpg', name: 'b.jpg' };
      const result = await uploadFile(file);
      expect(result).toEqual({ url: 'cloud://file123', name: 'b.jpg' });
      expect(wx.cloud.uploadFile).toHaveBeenCalled();
    });

    it('falls back to mockUploadFile when uploadProvider is cloud but wx.cloud is falsy', async () => {
      config.getRuntimeConfig.mockReturnValue({
        features: { uploadProvider: 'cloud' }
      });
      const originalCloud = wx.cloud;
      wx.cloud = undefined;
      const file = { tempFilePath: '/tmp/c.jpg', name: 'c.jpg' };
      const result = await uploadFile(file);
      expect(result).toEqual({ url: '/tmp/c.jpg', name: 'c.jpg' });
      wx.cloud = originalCloud;
    });
  });
});
