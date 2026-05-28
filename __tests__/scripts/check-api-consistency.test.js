describe('check-api-consistency', () => {
  let getExports, compareExports, findServiceFiles

  beforeEach(() => {
    jest.resetModules()
    const mod = require('../../scripts/check-api-consistency')
    getExports = mod.getExports
    compareExports = mod.compareExports
    findServiceFiles = mod.findServiceFiles
  })

  describe('getExports', () => {
    it('should extract named exports from module.exports object', () => {
      const fs = require('fs')
      jest.spyOn(fs, 'existsSync').mockReturnValue(true)
      jest.spyOn(fs, 'readFileSync').mockReturnValue(
        'module.exports = { getUser, updateUser, deleteUser }'
      )

      const exports = getExports('/test/service.js')
      expect(exports).toEqual(['deleteUser', 'getUser', 'updateUser'])

      fs.existsSync.mockRestore()
      fs.readFileSync.mockRestore()
    })

    it('should extract key-value exports', () => {
      const fs = require('fs')
      jest.spyOn(fs, 'existsSync').mockReturnValue(true)
      jest.spyOn(fs, 'readFileSync').mockReturnValue(
        'module.exports = { fetchData: fetchData, saveData: save }'
      )

      const exports = getExports('/test/service.js')
      expect(exports).toEqual(['fetchData', 'saveData'])

      fs.existsSync.mockRestore()
      fs.readFileSync.mockRestore()
    })

    it('should return empty array for non-existent file', () => {
      const fs = require('fs')
      jest.spyOn(fs, 'existsSync').mockReturnValue(false)

      const exports = getExports('/nonexistent.js')
      expect(exports).toEqual([])

      fs.existsSync.mockRestore()
    })

    it('should handle single export', () => {
      const fs = require('fs')
      jest.spyOn(fs, 'existsSync').mockReturnValue(true)
      jest.spyOn(fs, 'readFileSync').mockReturnValue(
        'module.exports = myService'
      )

      const exports = getExports('/test/service.js')
      expect(exports).toEqual(['myService'])

      fs.existsSync.mockRestore()
      fs.readFileSync.mockRestore()
    })
  })

  describe('compareExports', () => {
    it('should report missing exports in mock', () => {
      const result = compareExports(
        ['getUser', 'updateUser', 'deleteUser'],
        ['getUser', 'updateUser']
      )
      expect(result.missing).toEqual(['deleteUser'])
      expect(result.extra).toEqual([])
    })

    it('should report extra exports in mock', () => {
      const result = compareExports(
        ['getUser'],
        ['getUser', 'extraMethod']
      )
      expect(result.missing).toEqual([])
      expect(result.extra).toEqual(['extraMethod'])
    })

    it('should report both missing and extra', () => {
      const result = compareExports(
        ['a', 'b'],
        ['b', 'c']
      )
      expect(result.missing).toEqual(['a'])
      expect(result.extra).toEqual(['c'])
    })

    it('should return empty arrays when exports match', () => {
      const result = compareExports(
        ['getUser', 'updateUser'],
        ['getUser', 'updateUser']
      )
      expect(result.missing).toEqual([])
      expect(result.extra).toEqual([])
    })
  })

  describe('findServiceFiles', () => {
    it('should find JS files in a directory', () => {
      const fs = require('fs')
      const path = require('path')
      jest.spyOn(fs, 'existsSync').mockReturnValue(true)
      jest.spyOn(fs, 'readdirSync').mockReturnValue([
        'user.js',
        'order.js',
        'readme.md'
      ])

      const files = findServiceFiles('/services')
      expect(files).toEqual([
        path.join('/services', 'user.js'),
        path.join('/services', 'order.js')
      ])

      fs.existsSync.mockRestore()
      fs.readdirSync.mockRestore()
    })

    it('should return empty array if directory does not exist', () => {
      const fs = require('fs')
      jest.spyOn(fs, 'existsSync').mockReturnValue(false)

      const files = findServiceFiles('/nonexistent')
      expect(files).toEqual([])

      fs.existsSync.mockRestore()
    })
  })
})
