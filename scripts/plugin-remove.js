#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const rootDir = path.resolve(__dirname, '..')

function pluginExists(pluginName) {
  if (!pluginName) {
    return false
  }
  var targetDir = path.join(rootDir, 'miniprogram', 'plugins', pluginName)
  return fs.existsSync(targetDir)
}

function removePlugin(pluginName) {
  if (!pluginName) {
    return { success: false, error: 'Plugin name is required' }
  }

  var targetDir = path.join(rootDir, 'miniprogram', 'plugins', pluginName)

  if (!fs.existsSync(targetDir)) {
    return { success: false, error: 'Plugin not installed: ' + pluginName }
  }

  fs.rmSync(targetDir, { recursive: true })
  return { success: true, pluginName: pluginName }
}

function main() {
  var args = process.argv.slice(2)

  if (args.indexOf('--help') !== -1 || args.indexOf('-h') !== -1 || args.length === 0) {
    console.log('Usage: node scripts/plugin-remove.js <plugin-name>')
    console.log('')
    console.log('Removes a plugin from miniprogram/plugins/<name>/')
    process.exit(0)
  }

  var pluginName = args[0]
  var result = removePlugin(pluginName)

  if (!result.success) {
    console.error('Error: ' + result.error)
    process.exit(1)
  }

  console.log('Removed plugin: ' + pluginName)
}

if (require.main === module) {
  main()
}

module.exports = { removePlugin, pluginExists }
