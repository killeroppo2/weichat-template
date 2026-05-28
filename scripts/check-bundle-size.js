#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const ROOT_DIR = path.resolve(__dirname, '..', 'miniprogram')
const DEFAULT_THRESHOLD = 500 * 1024 // 500KB

/**
 * Recursively find all .js files and return their sizes.
 * @param {string} dir - Directory to scan
 * @returns {{ file: string, size: number }[]} Array of file info objects
 */
function calculateSize(dir) {
  var results = []
  if (!fs.existsSync(dir)) return results
  var entries = fs.readdirSync(dir, { withFileTypes: true })
  for (var i = 0; i < entries.length; i++) {
    var entry = entries[i]
    var fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue
      results = results.concat(calculateSize(fullPath))
    } else if (entry.name.endsWith('.js')) {
      var stat = fs.statSync(fullPath)
      results.push({ file: fullPath, size: stat.size })
    }
  }
  return results
}

/**
 * Get size breakdown by top-level directory.
 * @param {{ file: string, size: number }[]} files - Array of file info
 * @param {string} baseDir - Base directory for relative paths
 * @returns {Object} Map of directory name to total size in bytes
 */
function getDirectoryBreakdown(files, baseDir) {
  var breakdown = {}
  for (var i = 0; i < files.length; i++) {
    var rel = path.relative(baseDir, files[i].file)
    var topDir = rel.split(path.sep)[0]
    if (!breakdown[topDir]) {
      breakdown[topDir] = 0
    }
    breakdown[topDir] += files[i].size
  }
  return breakdown
}

function parseThreshold(args) {
  var threshold = DEFAULT_THRESHOLD
  for (var i = 0; i < args.length; i++) {
    if (args[i] === '--threshold' && args[i + 1]) {
      threshold = parseInt(args[i + 1], 10) * 1024
      break
    }
  }
  return threshold
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B'
  return (bytes / 1024).toFixed(2) + ' KB'
}

function main() {
  var threshold = parseThreshold(process.argv.slice(2))
  console.log('Checking bundle size (threshold: ' + formatBytes(threshold) + ')...')

  var files = calculateSize(ROOT_DIR)
  var totalSize = files.reduce(function (sum, f) {
    return sum + f.size
  }, 0)

  var breakdown = getDirectoryBreakdown(files, ROOT_DIR)
  console.log('\nDirectory breakdown:')
  var dirs = Object.keys(breakdown).sort()
  for (var i = 0; i < dirs.length; i++) {
    console.log('  ' + dirs[i] + '/: ' + formatBytes(breakdown[dirs[i]]))
  }

  console.log('\nTotal JS size: ' + formatBytes(totalSize))
  console.log('Threshold: ' + formatBytes(threshold))

  if (totalSize > threshold) {
    console.error('\nBundle size exceeds threshold!')
    process.exit(1)
  } else {
    console.log('\nBundle size is within limits.')
    process.exit(0)
  }
}

if (require.main === module) {
  main()
}

module.exports = { calculateSize, getDirectoryBreakdown }
