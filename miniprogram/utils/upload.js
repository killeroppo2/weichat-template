const config = require('../config/index')

function mockUploadFile(file) {
  return Promise.resolve({
    url: file.tempFilePath || '',
    name: file.name || 'image.jpg'
  })
}

function cloudUploadFile(file) {
  return wx.cloud.uploadFile({
    cloudPath: `uploads/${Date.now()}-${file.name || 'image.jpg'}`,
    filePath: file.tempFilePath
  }).then((res) => {
    return {
      url: res.fileID,
      name: file.name || 'image.jpg'
    }
  })
}

function uploadFile(file) {
  const runtimeConfig = config.getRuntimeConfig()

  if (runtimeConfig.features.uploadProvider === 'cloud' && wx.cloud) {
    return cloudUploadFile(file)
  }

  return mockUploadFile(file)
}

module.exports = {
  mockUploadFile,
  cloudUploadFile,
  uploadFile
}
