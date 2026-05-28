#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

var rootDir = path.resolve(__dirname, '..')

var INFRASTRUCTURE_PATTERNS = [
  'scripts/',
  'miniprogram/config/',
  'miniprogram/constants/',
  'miniprogram/core/',
  'miniprogram/utils/'
]

var BUSINESS_PATTERNS = [
  'miniprogram/pages/',
  'miniprogram/services/'
]

function getTemplateVersion(pkgPath) {
  var pkgFile = pkgPath || path.join(rootDir, 'package.json')
  if (!fs.existsSync(pkgFile)) {
    return null
  }
  var pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'))
  return pkg.templateVersion || null
}

function categorizeFile(filePath) {
  for (var i = 0; i < INFRASTRUCTURE_PATTERNS.length; i++) {
    if (filePath.indexOf(INFRASTRUCTURE_PATTERNS[i]) !== -1) {
      return 'infrastructure'
    }
  }
  for (var j = 0; j < BUSINESS_PATTERNS.length; j++) {
    if (filePath.indexOf(BUSINESS_PATTERNS[j]) !== -1) {
      return 'business'
    }
  }
  return 'other'
}

function collectFiles(dir, basePath) {
  basePath = basePath || ''
  var results = []
  if (!fs.existsSync(dir)) {
    return results
  }
  var items = fs.readdirSync(dir)
  for (var i = 0; i < items.length; i++) {
    var itemPath = path.join(dir, items[i])
    var relativePath = basePath ? basePath + '/' + items[i] : items[i]
    var stat = fs.statSync(itemPath)
    if (stat.isDirectory()) {
      var subFiles = collectFiles(itemPath, relativePath)
      results = results.concat(subFiles)
    } else {
      results.push(relativePath)
    }
  }
  return results
}

function getInfrastructureFiles(baseDir) {
  var allFiles = []
  var dirs = [
    { dir: path.join(baseDir, 'scripts'), prefix: 'scripts' },
    { dir: path.join(baseDir, 'miniprogram', 'config'), prefix: 'miniprogram/config' },
    { dir: path.join(baseDir, 'miniprogram', 'constants'), prefix: 'miniprogram/constants' },
    { dir: path.join(baseDir, 'miniprogram', 'core'), prefix: 'miniprogram/core' },
    { dir: path.join(baseDir, 'miniprogram', 'utils'), prefix: 'miniprogram/utils' }
  ]
  for (var i = 0; i < dirs.length; i++) {
    var files = collectFiles(dirs[i].dir, dirs[i].prefix)
    allFiles = allFiles.concat(files)
  }
  return allFiles.filter(function (f) {
    return f.endsWith('.js')
  })
}

function generateDiffReport(baseDir) {
  baseDir = baseDir || rootDir
  var version = getTemplateVersion(path.join(baseDir, 'package.json'))
  var infraFiles = getInfrastructureFiles(baseDir)

  var categorized = {
    infrastructure: [],
    business: [],
    other: []
  }

  for (var i = 0; i < infraFiles.length; i++) {
    var category = categorizeFile(infraFiles[i])
    categorized[category].push(infraFiles[i])
  }

  return {
    templateVersion: version,
    infrastructure: categorized.infrastructure,
    business: categorized.business,
    totalInfraFiles: categorized.infrastructure.length
  }
}

function run() {
  var report = generateDiffReport(rootDir)

  console.log('\nTemplate Diff Report')
  console.log('====================\n')
  console.log('Template Version: ' + (report.templateVersion || 'unknown'))
  console.log('')
  console.log('Infrastructure files (' + report.infrastructure.length + '):')
  for (var i = 0; i < report.infrastructure.length; i++) {
    console.log('  ' + report.infrastructure[i])
  }
  console.log('')
  console.log('Total infrastructure files: ' + report.totalInfraFiles)
}

if (require.main === module) {
  run()
} else {
  module.exports = {
    categorizeFile: categorizeFile,
    getTemplateVersion: getTemplateVersion,
    getInfrastructureFiles: getInfrastructureFiles,
    generateDiffReport: generateDiffReport,
    collectFiles: collectFiles,
    INFRASTRUCTURE_PATTERNS: INFRASTRUCTURE_PATTERNS,
    BUSINESS_PATTERNS: BUSINESS_PATTERNS
  }
}
