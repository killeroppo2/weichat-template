#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

var rootDir = path.resolve(__dirname, '..')

function getTemplateVersion(pkgPath) {
  var pkgFile = pkgPath || path.join(rootDir, 'package.json')
  if (!fs.existsSync(pkgFile)) {
    return null
  }
  var pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'))
  return pkg.templateVersion || null
}

function listInfrastructureFiles(baseDir) {
  baseDir = baseDir || rootDir
  var infraDirs = [
    path.join(baseDir, 'scripts'),
    path.join(baseDir, 'miniprogram', 'config'),
    path.join(baseDir, 'miniprogram', 'constants'),
    path.join(baseDir, 'miniprogram', 'core'),
    path.join(baseDir, 'miniprogram', 'utils')
  ]
  var files = []
  for (var i = 0; i < infraDirs.length; i++) {
    if (fs.existsSync(infraDirs[i])) {
      var dirFiles = collectJsFiles(infraDirs[i])
      files = files.concat(dirFiles)
    }
  }
  return files
}

function collectJsFiles(dir) {
  var results = []
  var items = fs.readdirSync(dir)
  for (var i = 0; i < items.length; i++) {
    var itemPath = path.join(dir, items[i])
    var stat = fs.statSync(itemPath)
    if (stat.isDirectory()) {
      results = results.concat(collectJsFiles(itemPath))
    } else if (items[i].endsWith('.js')) {
      results.push(itemPath)
    }
  }
  return results
}

function classifyFile(filePath) {
  var customIndicators = ['// custom', '// modified', '// override']
  if (!fs.existsSync(filePath)) {
    return 'missing'
  }
  var content = fs.readFileSync(filePath, 'utf8')
  var firstLine = content.split('\n')[0].toLowerCase()
  for (var i = 0; i < customIndicators.length; i++) {
    if (firstLine.indexOf(customIndicators[i]) !== -1) {
      return 'custom'
    }
  }
  return 'template-standard'
}

function generateUpgradeReport(baseDir) {
  baseDir = baseDir || rootDir
  var version = getTemplateVersion(path.join(baseDir, 'package.json'))
  var files = listInfrastructureFiles(baseDir)

  var report = {
    templateVersion: version,
    files: []
  }

  for (var i = 0; i < files.length; i++) {
    var classification = classifyFile(files[i])
    var relative = path.relative(baseDir, files[i])
    report.files.push({
      path: relative,
      classification: classification
    })
  }

  return report
}

function run() {
  var report = generateUpgradeReport(rootDir)

  console.log('\nTemplate Upgrade Report')
  console.log('=======================\n')
  console.log('Current Template Version: ' + (report.templateVersion || 'unknown'))
  console.log('')

  var standard = report.files.filter(function (f) { return f.classification === 'template-standard' })
  var custom = report.files.filter(function (f) { return f.classification === 'custom' })

  console.log('Template-standard files (' + standard.length + '):')
  for (var i = 0; i < standard.length; i++) {
    console.log('  [upgradable] ' + standard[i].path)
  }

  if (custom.length > 0) {
    console.log('')
    console.log('Custom files (' + custom.length + '):')
    for (var j = 0; j < custom.length; j++) {
      console.log('  [manual review] ' + custom[j].path)
    }
  }

  console.log('')
  console.log('Summary: ' + standard.length + ' upgradable, ' + custom.length + ' need manual review')
}

if (require.main === module) {
  run()
} else {
  module.exports = {
    getTemplateVersion: getTemplateVersion,
    listInfrastructureFiles: listInfrastructureFiles,
    classifyFile: classifyFile,
    generateUpgradeReport: generateUpgradeReport
  }
}
