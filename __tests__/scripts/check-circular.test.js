const { extractRequires, buildGraph, detectCycles } = require('../../scripts/check-circular')

describe('check-circular', () => {
  describe('extractRequires', () => {
    it('should extract single-quoted requires', () => {
      const content = "const foo = require('./foo')"
      expect(extractRequires(content)).toEqual(['./foo'])
    })

    it('should extract double-quoted requires', () => {
      const content = 'const bar = require("./bar")'
      expect(extractRequires(content)).toEqual(['./bar'])
    })

    it('should extract multiple requires', () => {
      const content = [
        "const a = require('./a')",
        "const b = require('../b')",
        "const c = require('some-module')"
      ].join('\n')
      expect(extractRequires(content)).toEqual(['./a', '../b', 'some-module'])
    })

    it('should return empty array for no requires', () => {
      const content = 'var x = 1'
      expect(extractRequires(content)).toEqual([])
    })

    it('should handle require with complex paths', () => {
      const content = "require('../utils/helper')"
      expect(extractRequires(content)).toEqual(['../utils/helper'])
    })
  })

  describe('buildGraph', () => {
    it('should build graph from file list', () => {
      const fs = require('fs')
      const originalReadFileSync = fs.readFileSync

      const files = ['/project/a.js', '/project/b.js']
      jest.spyOn(fs, 'readFileSync').mockImplementation((filePath) => {
        if (filePath === '/project/a.js') return "require('./b')"
        if (filePath === '/project/b.js') return 'module.exports = {}'
        return ''
      })

      const graph = buildGraph(files, '/project')
      expect(graph['/project/a.js']).toEqual(['/project/b.js'])
      expect(graph['/project/b.js']).toEqual([])

      fs.readFileSync.mockRestore()
    })

    it('should ignore non-relative requires', () => {
      const fs = require('fs')
      const files = ['/project/a.js']
      jest.spyOn(fs, 'readFileSync').mockImplementation(() => {
        return "require('lodash')"
      })

      const graph = buildGraph(files, '/project')
      expect(graph['/project/a.js']).toEqual([])

      fs.readFileSync.mockRestore()
    })
  })

  describe('detectCycles', () => {
    it('should detect a simple cycle', () => {
      const graph = {
        '/a.js': ['/b.js'],
        '/b.js': ['/a.js']
      }
      const cycles = detectCycles(graph)
      expect(cycles.length).toBeGreaterThan(0)
    })

    it('should return empty array for no cycles', () => {
      const graph = {
        '/a.js': ['/b.js'],
        '/b.js': ['/c.js'],
        '/c.js': []
      }
      const cycles = detectCycles(graph)
      expect(cycles).toEqual([])
    })

    it('should detect cycle in larger graph', () => {
      const graph = {
        '/a.js': ['/b.js'],
        '/b.js': ['/c.js'],
        '/c.js': ['/a.js'],
        '/d.js': []
      }
      const cycles = detectCycles(graph)
      expect(cycles.length).toBeGreaterThan(0)
    })

    it('should handle self-referencing node', () => {
      const graph = {
        '/a.js': ['/a.js']
      }
      const cycles = detectCycles(graph)
      expect(cycles.length).toBeGreaterThan(0)
    })

    it('should handle empty graph', () => {
      const graph = {}
      const cycles = detectCycles(graph)
      expect(cycles).toEqual([])
    })
  })
})
