const path = require('path')

describe('check-bundle-size', () => {
  let calculateSize, getDirectoryBreakdown

  beforeEach(() => {
    jest.resetModules()
    const mod = require('../../scripts/check-bundle-size')
    calculateSize = mod.calculateSize
    getDirectoryBreakdown = mod.getDirectoryBreakdown
  })

  describe('calculateSize', () => {
    it('should find JS files and return their sizes', () => {
      const fs = require('fs')
      const existsSyncOrig = fs.existsSync
      const readdirSyncOrig = fs.readdirSync
      const statSyncOrig = fs.statSync

      jest.spyOn(fs, 'existsSync').mockReturnValue(true)
      jest.spyOn(fs, 'readdirSync').mockImplementation((dir, opts) => {
        if (dir === '/test') {
          return [
            { name: 'file1.js', isDirectory: () => false },
            { name: 'file2.js', isDirectory: () => false },
            { name: 'style.css', isDirectory: () => false }
          ]
        }
        return []
      })
      jest.spyOn(fs, 'statSync').mockReturnValue({ size: 100 })

      const result = calculateSize('/test')
      expect(result).toHaveLength(2)
      expect(result[0].file).toBe(path.join('/test', 'file1.js'))
      expect(result[0].size).toBe(100)
      expect(result[1].file).toBe(path.join('/test', 'file2.js'))

      fs.existsSync.mockRestore()
      fs.readdirSync.mockRestore()
      fs.statSync.mockRestore()
    })

    it('should recurse into subdirectories', () => {
      const fs = require('fs')
      jest.spyOn(fs, 'existsSync').mockReturnValue(true)
      jest.spyOn(fs, 'readdirSync').mockImplementation((dir, opts) => {
        if (dir === '/test') {
          return [
            { name: 'subdir', isDirectory: () => true },
            { name: 'root.js', isDirectory: () => false }
          ]
        }
        if (dir === path.join('/test', 'subdir')) {
          return [{ name: 'nested.js', isDirectory: () => false }]
        }
        return []
      })
      jest.spyOn(fs, 'statSync').mockReturnValue({ size: 50 })

      const result = calculateSize('/test')
      expect(result).toHaveLength(2)

      fs.existsSync.mockRestore()
      fs.readdirSync.mockRestore()
      fs.statSync.mockRestore()
    })

    it('should skip node_modules', () => {
      const fs = require('fs')
      jest.spyOn(fs, 'existsSync').mockReturnValue(true)
      jest.spyOn(fs, 'readdirSync').mockImplementation((dir, opts) => {
        if (dir === '/test') {
          return [
            { name: 'node_modules', isDirectory: () => true },
            { name: 'app.js', isDirectory: () => false }
          ]
        }
        return []
      })
      jest.spyOn(fs, 'statSync').mockReturnValue({ size: 200 })

      const result = calculateSize('/test')
      expect(result).toHaveLength(1)
      expect(result[0].file).toBe(path.join('/test', 'app.js'))

      fs.existsSync.mockRestore()
      fs.readdirSync.mockRestore()
      fs.statSync.mockRestore()
    })

    it('should return empty array if directory does not exist', () => {
      const fs = require('fs')
      jest.spyOn(fs, 'existsSync').mockReturnValue(false)

      const result = calculateSize('/nonexistent')
      expect(result).toEqual([])

      fs.existsSync.mockRestore()
    })
  })

  describe('getDirectoryBreakdown', () => {
    it('should group file sizes by top-level directory', () => {
      const files = [
        { file: '/base/utils/a.js', size: 100 },
        { file: '/base/utils/b.js', size: 200 },
        { file: '/base/components/c.js', size: 300 }
      ]
      const breakdown = getDirectoryBreakdown(files, '/base')
      expect(breakdown.utils).toBe(300)
      expect(breakdown.components).toBe(300)
    })

    it('should handle files in root directory', () => {
      const files = [
        { file: '/base/app.js', size: 50 }
      ]
      const breakdown = getDirectoryBreakdown(files, '/base')
      expect(breakdown['app.js']).toBe(50)
    })

    it('should return empty object for empty input', () => {
      const breakdown = getDirectoryBreakdown([], '/base')
      expect(breakdown).toEqual({})
    })
  })
})
