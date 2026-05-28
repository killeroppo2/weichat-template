#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const ROOT_DIR = path.resolve(__dirname, '..', 'miniprogram')

/**
 * Get exported function/property names from a module file.
 * @param {string} filePath - Path to the JS file
 * @returns {string[]} Array of export names
 */
function getExports(filePath) {
  if (!fs.existsSync(filePath)) return []
  var content = fs.readFileSync(filePath, 'utf8')

  // Match module.exports = { key1, key2, ... }
  var objectMatch = content.match(
    /module\.exports\s*=\s*\{([^}]+)\}/
  )
  if (objectMatch) {
    var body = objectMatch[1]
    var keys = body
      .split(',')
      .map(function (s) {
        var trimmed = s.trim()
        // Handle "key: value" and shorthand "key"
        var colonIndex = trimmed.indexOf(':')
        if (colonIndex > -1) {
          return trimmed.substring(0, colonIndex).trim()
        }
        return trimmed
      })
      .filter(function (s) {
        return s.length > 0 && /^\w+$/.test(s)
      })
    return keys.sort()
  }

  // Match module.exports = singleValue
  var singleMatch = content.match(/module\.exports\s*=\s*(\w+)/)
  if (singleMatch) {
    return [singleMatch[1]]
  }

  return []
}

/**
 * Compare exports between two files.
 * @param {string[]} serviceExports - Exports from service file
 * @param {string[]} mockExports - Exports from mock file
 * @returns {{ missing: string[], extra: string[] }} Differences
 */
function compareExports(serviceExports, mockExports) {
  var missing = serviceExports.filter(function (e) {
    return mockExports.indexOf(e) === -1
  })
  var extra = mockExports.filter(function (e) {
    return serviceExports.indexOf(e) === -1
  })
  return { missing: missing, extra: extra }
}

/**
 * Find service JS files in a directory.
 * @param {string} dir - Directory to scan
 * @returns {string[]} Array of file paths
 */
function findServiceFiles(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter(function (f) {
      return f.endsWith('.js')
    })
    .map(function (f) {
      return path.join(dir, f)
    })
}

function main() {
  var servicesDir = path.join(ROOT_DIR, 'services')
  var mockDir = path.join(ROOT_DIR, 'services', 'mock')

  // Also check miniprogram/mock/ as alternative
  if (!fs.existsSync(mockDir)) {
    mockDir = path.join(ROOT_DIR, 'mock')
  }

  if (!fs.existsSync(servicesDir)) {
    console.log('No services directory found - skipping')
    process.exit(0)
  }

  if (!fs.existsSync(mockDir)) {
    console.log('No mock directory found - skipping')
    process.exit(0)
  }

  console.log('Checking API consistency...')
  console.log('Services: ' + servicesDir)
  console.log('Mocks: ' + mockDir)

  var serviceFiles = findServiceFiles(servicesDir)
  var mockFiles = findServiceFiles(mockDir)
  var hasMismatch = false

  for (var i = 0; i < serviceFiles.length; i++) {
    var serviceFile = serviceFiles[i]
    var baseName = path.basename(serviceFile)
    var mockFile = path.join(mockDir, baseName)

    if (mockFiles.indexOf(mockFile) === -1) continue

    var serviceExports = getExports(serviceFile)
    var mockExports = getExports(mockFile)
    var diff = compareExports(serviceExports, mockExports)

    if (diff.missing.length > 0 || diff.extra.length > 0) {
      hasMismatch = true
      console.error('\nMismatch in ' + baseName + ':')
      if (diff.missing.length > 0) {
        console.error(
          '  Missing in mock: ' + diff.missing.join(', ')
        )
      }
      if (diff.extra.length > 0) {
        console.error(
          '  Extra in mock: ' + diff.extra.join(', ')
        )
      }
    }
  }

  if (hasMismatch) {
    console.error('\nAPI consistency check failed!')
    process.exit(1)
  } else {
    console.log('\nAPI consistency check passed.')
    process.exit(0)
  }
}

if (require.main === module) {
  main()
}

module.exports = { getExports, compareExports, findServiceFiles }
