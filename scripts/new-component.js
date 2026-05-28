#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const [componentName] = process.argv.slice(2)

if (!componentName) {
  console.error('Usage: node scripts/new-component.js <component-name>')
  process.exit(1)
}

const rootDir = path.resolve(__dirname, '..')
const templateDir = path.join(rootDir, 'templates', 'components', 'default')
const targetDir = path.join(rootDir, 'miniprogram', 'components', componentName)

if (!fs.existsSync(templateDir)) {
  console.error('Template directory not found: templates/components/default/')
  process.exit(1)
}

if (fs.existsSync(targetDir)) {
  console.error(`Component already exists: ${componentName}`)
  process.exit(1)
}

fs.mkdirSync(targetDir, { recursive: true })

const files = fs.readdirSync(templateDir)

for (const fileName of files) {
  const sourcePath = path.join(templateDir, fileName)
  const targetPath = path.join(targetDir, fileName)
  const content = fs
    .readFileSync(sourcePath, 'utf8')
    .replace(/__COMPONENT_NAME__/g, componentName)

  fs.writeFileSync(targetPath, content)
}

console.log(`Created component: miniprogram/components/${componentName}/`)
console.log(`  - index.js`)
console.log(`  - index.json`)
console.log(`  - index.wxml`)
console.log(`  - index.wxss`)
