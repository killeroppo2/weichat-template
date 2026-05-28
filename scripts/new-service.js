#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const [serviceName] = process.argv.slice(2)

if (!serviceName) {
  console.error('Usage: node scripts/new-service.js <service-name>')
  process.exit(1)
}

const rootDir = path.resolve(__dirname, '..')
const serviceTemplatePath = path.join(rootDir, 'templates', 'services', 'service.js.tpl')
const testTemplatePath = path.join(rootDir, 'templates', 'services', 'service.test.js.tpl')
const targetServicePath = path.join(rootDir, 'miniprogram', 'services', 'modules', `${serviceName}.js`)
const targetTestPath = path.join(rootDir, '__tests__', 'services', 'modules', `${serviceName}.test.js`)

if (fs.existsSync(targetServicePath)) {
  console.error(`Service already exists: ${serviceName}`)
  process.exit(1)
}

const pascalName = toPascalCase(serviceName)

const serviceContent = fs
  .readFileSync(serviceTemplatePath, 'utf8')
  .replace(/__SERVICE_NAME_PASCAL__/g, pascalName)
  .replace(/__SERVICE_NAME__/g, serviceName)

const testContent = fs
  .readFileSync(testTemplatePath, 'utf8')
  .replace(/__SERVICE_NAME_PASCAL__/g, pascalName)
  .replace(/__SERVICE_NAME__/g, serviceName)

fs.mkdirSync(path.dirname(targetServicePath), { recursive: true })
fs.mkdirSync(path.dirname(targetTestPath), { recursive: true })

fs.writeFileSync(targetServicePath, serviceContent)
fs.writeFileSync(targetTestPath, testContent)

console.log(`Created service: miniprogram/services/modules/${serviceName}.js`)
console.log(`Created test: __tests__/services/modules/${serviceName}.test.js`)

function toPascalCase(input) {
  return input
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}
