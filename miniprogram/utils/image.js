/**
 * Image utility functions for WeChat miniprogram.
 * @module utils/image
 */

/**
 * Choose and compress images.
 * @param {Object} [options]
 * @param {number} [options.count=9] - Max number of images
 * @param {string[]} [options.sizeType=['compressed']] - Size type
 * @param {number} [options.maxWidth=1080] - Max width for compression
 * @param {number} [options.quality=80] - JPEG quality (0-100)
 * @returns {Promise<Array<{tempFilePath: string, size: number, width: number, height: number}>>}
 */
function chooseAndCompress(options) {
  var opts = options || {}
  var count = opts.count || 9
  var sizeType = opts.sizeType || ['compressed']
  var quality = opts.quality || 80

  return new Promise(function (resolve, reject) {
    wx.chooseMedia({
      count: count,
      mediaType: ['image'],
      sizeType: sizeType,
      success: function (res) {
        var files = res.tempFiles || []
        var results = files.map(function (file) {
          return {
            tempFilePath: file.tempFilePath,
            size: file.size || 0,
            width: file.width || 0,
            height: file.height || 0
          }
        })
        resolve(results)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

/**
 * Generate a short cache key from a URL.
 * @param {string} url - Image URL
 * @returns {string} Cache key
 */
function generateCacheKey(url) {
  if (!url) return ''
  var hash = 0
  for (var i = 0; i < url.length; i++) {
    var char = url.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return 'img_' + Math.abs(hash).toString(36)
}

/**
 * Create a thumbnail path from an original file path.
 * @param {string} originalPath - Original file path
 * @param {string} [suffix='_thumb'] - Suffix to append
 * @returns {string} Thumbnail path
 */
function createThumbnailPath(originalPath, suffix) {
  if (!originalPath) return ''
  suffix = suffix || '_thumb'
  var lastDot = originalPath.lastIndexOf('.')
  if (lastDot === -1) {
    return originalPath + suffix
  }
  return originalPath.substring(0, lastDot) + suffix + originalPath.substring(lastDot)
}

/**
 * Batch upload files with concurrency control and progress tracking.
 * @param {Array} files - Array of file objects with tempFilePath
 * @param {function} uploadFn - Upload function that takes a file and returns a Promise
 * @param {Object} [options]
 * @param {number} [options.concurrency=3] - Max concurrent uploads
 * @param {function} [options.onProgress] - Progress callback: ({ completed, total, current })
 * @returns {Promise<Array<{success: boolean, result?: *, error?: *}>>}
 */
function batchUpload(files, uploadFn, options) {
  if (!files || files.length === 0) {
    return Promise.resolve([])
  }

  var opts = options || {}
  var concurrency = opts.concurrency || 3
  var onProgress = opts.onProgress || null
  var results = new Array(files.length)
  var completed = 0
  var nextIndex = 0

  return new Promise(function (resolve) {
    function processNext() {
      if (nextIndex >= files.length) {
        if (completed >= files.length) {
          resolve(results)
        }
        return
      }

      var index = nextIndex
      nextIndex++

      Promise.resolve()
        .then(function () {
          return uploadFn(files[index])
        })
        .then(function (result) {
          results[index] = { success: true, result: result }
        })
        .catch(function (error) {
          results[index] = { success: false, error: error }
        })
        .then(function () {
          completed++
          if (onProgress) {
            onProgress({ completed: completed, total: files.length, current: files[index] })
          }
          if (completed >= files.length) {
            resolve(results)
          } else {
            processNext()
          }
        })
    }

    // Start initial batch
    var initial = Math.min(concurrency, files.length)
    for (var i = 0; i < initial; i++) {
      processNext()
    }
  })
}

module.exports = {
  chooseAndCompress,
  generateCacheKey,
  createThumbnailPath,
  batchUpload
}
