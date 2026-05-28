#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const ROOT_DIR = path.resolve(__dirname, '..', 'miniprogram')

/**
 * Recursively find all .js files in a directory.
 * @param {string} dir - Directory to scan
 * @returns {string[]} Array of absolute file paths
 */
function findJsFiles(dir) {
  var results = []
  if (!fs.existsSync(dir)) return results
  var entries = fs.readdirSync(dir, { withFileTypes: true })
  for (var i = 0; i < entries.length; i++) {
    var entry = entries[i]
    var fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue
      results = results.concat(findJsFiles(fullPath))
    } else if (entry.name.endsWith('.js')) {
      results.push(fullPath)
    }
  }
  return results
}

/**
 * Extract require() paths from file content.
 * @param {string} content - File content
 * @returns {string[]} Array of required paths
 */
function extractRequires(content) {
  var requires = []
  var regex = /require\(['"]([^'"]+)['"]\)/g
  var match
  while ((match = regex.exec(content)) !== null) {
    requires.push(match[1])
  }
  return requires
}

/**
 * Build a dependency graph from files.
 * @param {string[]} files - Array of absolute file paths
 * @param {string} baseDir - Base directory for resolving paths
 * @returns {Object} Adjacency list mapping absolute paths to their dependencies
 */
function buildGraph(files, _baseDir) {
  var graph = {}
  var fileSet = new Set(files)

  for (var i = 0; i < files.length; i++) {
    var file = files[i]
    var content = fs.readFileSync(file, 'utf8')
    var requires = extractRequires(content)
    graph[file] = []

    for (var j = 0; j < requires.length; j++) {
      var req = requires[j]
      if (!req.startsWith('.')) continue

      var dir = path.dirname(file)
      var resolved = path.resolve(dir, req)

      // Try with .js extension
      if (!resolved.endsWith('.js')) {
        if (fileSet.has(resolved + '.js')) {
          resolved = resolved + '.js'
        } else if (fileSet.has(path.join(resolved, 'index.js'))) {
          resolved = path.join(resolved, 'index.js')
        } else {
          resolved = resolved + '.js'
        }
      }

      if (fileSet.has(resolved)) {
        graph[file].push(resolved)
      }
    }
  }

  return graph
}

/**
 * Detect circular dependencies using DFS.
 * @param {Object} graph - Adjacency list
 * @returns {string[][]} Array of cycles found (each cycle is array of file paths)
 */
function detectCycles(graph) {
  var VISITING = 1
  var VISITED = 2
  var state = {}
  var cycles = []
  var currentPath = []

  function dfs(node) {
    if (state[node] === VISITED) return
    if (state[node] === VISITING) {
      var cycleStart = currentPath.indexOf(node)
      if (cycleStart !== -1) {
        cycles.push(currentPath.slice(cycleStart).concat(node))
      }
      return
    }

    state[node] = VISITING
    currentPath.push(node)

    var neighbors = graph[node] || []
    for (var i = 0; i < neighbors.length; i++) {
      dfs(neighbors[i])
    }

    currentPath.pop()
    state[node] = VISITED
  }

  var nodes = Object.keys(graph)
  for (var i = 0; i < nodes.length; i++) {
    dfs(nodes[i])
  }

  return cycles
}

function main() {
  console.log('Checking for circular dependencies...')
  var files = findJsFiles(ROOT_DIR)
  console.log('Found ' + files.length + ' JS files')

  var graph = buildGraph(files, ROOT_DIR)
  var cycles = detectCycles(graph)

  if (cycles.length === 0) {
    console.log('No circular dependencies found.')
    process.exit(0)
  } else {
    console.error('Circular dependencies detected:')
    for (var i = 0; i < cycles.length; i++) {
      var cycle = cycles[i].map(function (f) {
        return path.relative(ROOT_DIR, f)
      })
      console.error('  ' + cycle.join(' -> '))
    }
    process.exit(1)
  }
}

if (require.main === module) {
  main()
}

module.exports = { findJsFiles, extractRequires, buildGraph, detectCycles }
