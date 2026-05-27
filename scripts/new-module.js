#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const [moduleName] = process.argv.slice(2)

if (!moduleName) {
  console.error('Usage: node scripts/new-module.js <module-name>')
  process.exit(1)
}

const rootDir = path.resolve(__dirname, '..')
const templatePath = path.join(rootDir, 'templates', 'modules', 'module.js.tpl')
const targetPath = path.join(rootDir, 'miniprogram', 'services', 'modules', `${moduleName}.js`)

if (fs.existsSync(targetPath)) {
  console.error(`Module already exists: ${moduleName}`)
  process.exit(1)
}

const content = fs
  .readFileSync(templatePath, 'utf8')
  .replace(/__MODULE_NAME__/g, moduleName)
  .replace(/__FUNCTION_NAME__/g, `get${toPascalCase(moduleName)}List`)

fs.writeFileSync(targetPath, content)

console.log(`Created module: miniprogram/services/modules/${moduleName}.js`)

function toPascalCase(input) {
  return input
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}
