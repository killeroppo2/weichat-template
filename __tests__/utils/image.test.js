const { chooseAndCompress, generateCacheKey, createThumbnailPath, batchUpload } = require('../../miniprogram/utils/image')

describe('image utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('chooseAndCompress', () => {
    it('should resolve with file array on success', async () => {
      wx.chooseMedia = jest.fn().mockImplementation(function (opts) {
        opts.success({
          tempFiles: [
            { tempFilePath: '/tmp/img1.jpg', size: 1000, width: 800, height: 600 },
            { tempFilePath: '/tmp/img2.jpg', size: 2000, width: 1024, height: 768 }
          ]
        })
      })

      const result = await chooseAndCompress({ count: 2 })
      expect(result).toHaveLength(2)
      expect(result[0]).toEqual({
        tempFilePath: '/tmp/img1.jpg',
        size: 1000,
        width: 800,
        height: 600
      })
    })

    it('should use default options', async () => {
      wx.chooseMedia = jest.fn().mockImplementation(function (opts) {
        expect(opts.count).toBe(9)
        expect(opts.mediaType).toEqual(['image'])
        expect(opts.sizeType).toEqual(['compressed'])
        opts.success({ tempFiles: [] })
      })

      await chooseAndCompress()
    })

    it('should reject on failure', async () => {
      wx.chooseMedia = jest.fn().mockImplementation(function (opts) {
        opts.fail({ errMsg: 'user cancel' })
      })

      await expect(chooseAndCompress()).rejects.toEqual({ errMsg: 'user cancel' })
    })

    it('should handle files without size/dimensions', async () => {
      wx.chooseMedia = jest.fn().mockImplementation(function (opts) {
        opts.success({ tempFiles: [{ tempFilePath: '/tmp/x.jpg' }] })
      })

      const result = await chooseAndCompress()
      expect(result[0]).toEqual({
        tempFilePath: '/tmp/x.jpg',
        size: 0,
        width: 0,
        height: 0
      })
    })
  })

  describe('generateCacheKey', () => {
    it('should generate a string key', () => {
      const key = generateCacheKey('https://example.com/image.png')
      expect(typeof key).toBe('string')
      expect(key.startsWith('img_')).toBe(true)
    })

    it('should generate consistent keys for the same URL', () => {
      const key1 = generateCacheKey('https://example.com/a.png')
      const key2 = generateCacheKey('https://example.com/a.png')
      expect(key1).toBe(key2)
    })

    it('should generate different keys for different URLs', () => {
      const key1 = generateCacheKey('https://example.com/a.png')
      const key2 = generateCacheKey('https://example.com/b.png')
      expect(key1).not.toBe(key2)
    })

    it('should return empty string for empty input', () => {
      expect(generateCacheKey('')).toBe('')
      expect(generateCacheKey(null)).toBe('')
      expect(generateCacheKey(undefined)).toBe('')
    })
  })

  describe('createThumbnailPath', () => {
    it('should insert suffix before extension', () => {
      expect(createThumbnailPath('/images/photo.jpg')).toBe('/images/photo_thumb.jpg')
    })

    it('should use custom suffix', () => {
      expect(createThumbnailPath('/images/photo.png', '_small')).toBe('/images/photo_small.png')
    })

    it('should handle files without extension', () => {
      expect(createThumbnailPath('/images/photo')).toBe('/images/photo_thumb')
    })

    it('should return empty string for empty input', () => {
      expect(createThumbnailPath('')).toBe('')
      expect(createThumbnailPath(null)).toBe('')
    })
  })

  describe('batchUpload', () => {
    it('should upload all files and return results', async () => {
      const files = [
        { tempFilePath: '/tmp/1.jpg' },
        { tempFilePath: '/tmp/2.jpg' },
        { tempFilePath: '/tmp/3.jpg' }
      ]
      const uploadFn = jest.fn().mockResolvedValue({ url: 'https://cdn.example.com/img.jpg' })

      const results = await batchUpload(files, uploadFn)
      expect(results).toHaveLength(3)
      expect(results.every(r => r.success)).toBe(true)
      expect(uploadFn).toHaveBeenCalledTimes(3)
    })

    it('should handle upload failures per file', async () => {
      const files = [
        { tempFilePath: '/tmp/1.jpg' },
        { tempFilePath: '/tmp/2.jpg' }
      ]
      const uploadFn = jest.fn()
        .mockResolvedValueOnce({ url: 'ok' })
        .mockRejectedValueOnce(new Error('upload failed'))

      const results = await batchUpload(files, uploadFn)
      expect(results[0].success).toBe(true)
      expect(results[1].success).toBe(false)
      expect(results[1].error.message).toBe('upload failed')
    })

    it('should respect concurrency limit', async () => {
      let concurrent = 0
      let maxConcurrent = 0
      const files = Array(6).fill(null).map((_, i) => ({ tempFilePath: `/tmp/${i}.jpg` }))

      const uploadFn = jest.fn().mockImplementation(() => {
        concurrent++
        maxConcurrent = Math.max(maxConcurrent, concurrent)
        return new Promise(resolve => {
          setTimeout(() => {
            concurrent--
            resolve({ ok: true })
          }, 10)
        })
      })

      const promise = batchUpload(files, uploadFn, { concurrency: 2 })
      // Advance timers to let uploads complete
      for (let i = 0; i < 10; i++) {
        await Promise.resolve() // flush microtasks
        jest.advanceTimersByTime && jest.advanceTimersByTime(10)
        await Promise.resolve()
      }
      const results = await promise
      expect(results).toHaveLength(6)
      expect(maxConcurrent).toBeLessThanOrEqual(2)
    })

    it('should call onProgress callback', async () => {
      const files = [{ tempFilePath: '/tmp/1.jpg' }, { tempFilePath: '/tmp/2.jpg' }]
      const uploadFn = jest.fn().mockResolvedValue({})
      const onProgress = jest.fn()

      await batchUpload(files, uploadFn, { onProgress })
      expect(onProgress).toHaveBeenCalledTimes(2)
      expect(onProgress).toHaveBeenCalledWith({
        completed: 1,
        total: 2,
        current: files[0]
      })
      expect(onProgress).toHaveBeenCalledWith({
        completed: 2,
        total: 2,
        current: files[1]
      })
    })

    it('should resolve empty for empty files array', async () => {
      const result = await batchUpload([], jest.fn())
      expect(result).toEqual([])
    })

    it('should resolve empty for null files', async () => {
      const result = await batchUpload(null, jest.fn())
      expect(result).toEqual([])
    })
  })
})
