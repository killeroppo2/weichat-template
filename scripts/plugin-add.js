#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const rootDir = path.resolve(__dirname, '..')

function validatePlugin(pluginName) {
  if (!pluginName) {
    return { valid: false, error: 'Plugin name is required' }
  }
  var sourceDir = path.join(rootDir, 'plugins', pluginName)
  if (!fs.existsSync(sourceDir)) {
    return { valid: false, error: 'Plugin not found in plugins/' + pluginName }
  }
  var targetDir = path.join(rootDir, 'miniprogram', 'plugins', pluginName)
  if (fs.existsSync(targetDir)) {
    return { valid: false, error: 'Plugin already installed: ' + pluginName }
  }
  return { valid: true, sourceDir: sourceDir, targetDir: targetDir }
}

function addPlugin(pluginName) {
  var result = validatePlugin(pluginName)
  if (!result.valid) {
    return { success: false, error: result.error }
  }

  fs.mkdirSync(result.targetDir, { recursive: true })

  var sourceFile = path.join(result.sourceDir, 'index.js')
  var targetFile = path.join(result.targetDir, 'index.js')

  if (fs.existsSync(sourceFile)) {
    fs.copyFileSync(sourceFile, targetFile)
  }

  return { success: true, pluginName: pluginName, targetDir: result.targetDir }
}

function main() {
  var args = process.argv.slice(2)

  if (args.indexOf('--help') !== -1 || args.indexOf('-h') !== -1 || args.length === 0) {
    console.log('Usage: node scripts/plugin-add.js <plugin-name>')
    console.log('')
    console.log('Copies a plugin from plugins/<name>/ into miniprogram/plugins/<name>/')
    console.log('')
    console.log('Available plugins:')
    var pluginsDir = path.join(rootDir, 'plugins')
    if (fs.existsSync(pluginsDir)) {
      var entries = fs.readdirSync(pluginsDir)
      entries.forEach(function (entry) {
        var entryPath = path.join(pluginsDir, entry)
        if (fs.statSync(entryPath).isDirectory()) {
          console.log('  - ' + entry)
        }
      })
    }
    process.exit(0)
  }

  var pluginName = args[0]
  var result = addPlugin(pluginName)

  if (!result.success) {
    console.error('Error: ' + result.error)
    process.exit(1)
  }

  console.log('Added plugin: ' + pluginName)
  console.log('  Installed to: miniprogram/plugins/' + pluginName + '/')
}

if (require.main === module) {
  main()
}

module.exports = { addPlugin, validatePlugin }
