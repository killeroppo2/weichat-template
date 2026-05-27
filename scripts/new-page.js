#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const [pageName, templateName = 'basic'] = process.argv.slice(2)

if (!pageName) {
  console.error('Usage: node scripts/new-page.js <page-name> [basic|list|form]')
  process.exit(1)
}

const rootDir = path.resolve(__dirname, '..')
const templateDir = path.join(rootDir, 'templates', 'pages', templateName)
const pageDir = path.join(rootDir, 'miniprogram', 'pages', pageName)

if (!fs.existsSync(templateDir)) {
  console.error(`Unknown template: ${templateName}`)
  process.exit(1)
}

if (fs.existsSync(pageDir)) {
  console.error(`Page already exists: ${pageName}`)
  process.exit(1)
}

fs.mkdirSync(pageDir, { recursive: true })

for (const fileName of fs.readdirSync(templateDir)) {
  const sourcePath = path.join(templateDir, fileName)
  const targetPath = path.join(pageDir, fileName)
  const content = fs
    .readFileSync(sourcePath, 'utf8')
    .replace(/__PAGE_NAME__/g, pageName)
    .replace(/__PAGE_TITLE__/g, formatTitle(pageName))

  fs.writeFileSync(targetPath, content)
}

console.log(`Created page: miniprogram/pages/${pageName}`)

function formatTitle(input) {
  return input
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
