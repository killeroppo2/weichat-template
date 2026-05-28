#!/usr/bin/env node
const fs = require('fs')
const path = require('path')
const readline = require('readline')

var rootDir = path.resolve(__dirname, '..')
var manifestsDir = path.join(rootDir, 'miniprogram', 'manifests')
var startersDir = path.join(rootDir, 'starters')

function loadManifests(dir) {
  var files = fs.readdirSync(dir).filter(function (f) {
    return f.endsWith('.json')
  })
  var manifests = {}
  for (var i = 0; i < files.length; i++) {
    var content = fs.readFileSync(path.join(dir, files[i]), 'utf8')
    var manifest = JSON.parse(content)
    manifests[manifest.name] = manifest
  }
  return manifests
}

function resolveModules(selectedModules, manifests) {
  var resolved = {}
  var queue = selectedModules.slice()

  while (queue.length > 0) {
    var current = queue.shift()
    if (resolved[current]) {
      continue
    }
    var manifest = manifests[current]
    if (!manifest) {
      continue
    }
    resolved[current] = true
    var deps = manifest.depends || []
    for (var i = 0; i < deps.length; i++) {
      if (!resolved[deps[i]]) {
        queue.push(deps[i])
      }
    }
  }

  return Object.keys(resolved).sort()
}

function getModuleFiles(modules, manifests) {
  var files = []
  for (var i = 0; i < modules.length; i++) {
    var manifest = manifests[modules[i]]
    if (manifest && manifest.files) {
      for (var j = 0; j < manifest.files.length; j++) {
        if (files.indexOf(manifest.files[j]) === -1) {
          files.push(manifest.files[j])
        }
      }
    }
  }
  return files.sort()
}

function categorizeFiles(type) {
  var starterDir = path.join(startersDir, type)
  if (!fs.existsSync(starterDir)) {
    return { pages: [], services: [], components: [] }
  }

  var manifestPath = path.join(starterDir, 'manifest.json')
  if (!fs.existsSync(manifestPath)) {
    return { pages: [], services: [], components: [] }
  }

  var manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  return {
    pages: manifest.pages || [],
    services: manifest.services || [],
    components: manifest.components || []
  }
}

function showHelp() {
  console.log('Usage: node scripts/create-app.js [options]')
  console.log('')
  console.log('Interactive CLI wizard to create a new WeChat Mini-Program project.')
  console.log('')
  console.log('Options:')
  console.log('  --help    Show this help message')
  console.log('')
  console.log('Project types:')
  console.log('  ecommerce   E-commerce with product catalog, cart, checkout')
  console.log('  booking     Booking system with calendar and scheduling')
  console.log('  social      Social features with feeds and messaging')
  console.log('  tool        Utility app with tools and calculators')
  console.log('  content     Content-focused app with articles and media')
  console.log('  custom      Blank starter with no pre-built pages')
  console.log('')
  console.log('Available modules:')
  console.log('  websocket, offline-queue, network-monitor, circuit-breaker,')
  console.log('  event-bus, analytics, security, image, theme, validator,')
  console.log('  perf, feature-flags, plugin-system')
}

function askQuestion(rl, question) {
  return new Promise(function (resolve) {
    rl.question(question, function (answer) {
      resolve(answer.trim())
    })
  })
}

async function runInteractive() {
  var rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  })

  console.log('\nWeChat Mini-Program Project Creator\n')

  var projectName = await askQuestion(rl, 'Project name: ')
  if (!projectName) {
    console.error('Error: Project name is required.')
    rl.close()
    process.exit(1)
  }

  console.log('\nProject types: ecommerce, booking, social, tool, content, custom')
  var projectType = await askQuestion(rl, 'Project type: ')
  var validTypes = ['ecommerce', 'booking', 'social', 'tool', 'content', 'custom']
  if (validTypes.indexOf(projectType) === -1) {
    console.error('Error: Invalid project type. Choose from: ' + validTypes.join(', '))
    rl.close()
    process.exit(1)
  }

  var manifests = loadManifests(manifestsDir)
  var moduleNames = Object.keys(manifests).sort()
  console.log('\nAvailable modules: ' + moduleNames.join(', '))
  var modulesInput = await askQuestion(rl, 'Include modules (comma-separated, or "none"): ')

  rl.close()

  var selectedModules = []
  if (modulesInput && modulesInput !== 'none') {
    selectedModules = modulesInput.split(',').map(function (m) {
      return m.trim()
    }).filter(function (m) {
      return m.length > 0
    })
  }

  var starterManifestPath = path.join(startersDir, projectType, 'manifest.json')
  if (fs.existsSync(starterManifestPath)) {
    var starterManifest = JSON.parse(fs.readFileSync(starterManifestPath, 'utf8'))
    if (starterManifest.modules) {
      for (var i = 0; i < starterManifest.modules.length; i++) {
        if (selectedModules.indexOf(starterManifest.modules[i]) === -1) {
          selectedModules.push(starterManifest.modules[i])
        }
      }
    }
  }

  var resolved = resolveModules(selectedModules, manifests)
  var files = getModuleFiles(resolved, manifests)

  console.log('\nProject: ' + projectName)
  console.log('Type: ' + projectType)
  console.log('Modules: ' + (resolved.length > 0 ? resolved.join(', ') : '(none)'))
  console.log('Module files: ' + (files.length > 0 ? files.join(', ') : '(none)'))

  var outputDir = path.resolve(process.cwd(), projectName)
  console.log('Output: ' + outputDir)

  // Create project directory structure
  var miniprogramDir = path.join(outputDir, 'miniprogram')
  fs.mkdirSync(miniprogramDir, { recursive: true })

  // Copy resolved module files
  for (var f = 0; f < files.length; f++) {
    var srcFile = path.join(rootDir, 'miniprogram', files[f])
    var destFile = path.join(miniprogramDir, files[f])
    if (fs.existsSync(srcFile)) {
      fs.mkdirSync(path.dirname(destFile), { recursive: true })
      fs.copyFileSync(srcFile, destFile)
    }
  }

  // Copy starter kit files if applicable
  var starterSrcDir = path.join(startersDir, projectType)
  if (projectType !== 'custom' && fs.existsSync(starterSrcDir)) {
    var starterPagesDir = path.join(starterSrcDir, 'pages')
    var starterServicesDir = path.join(starterSrcDir, 'services')
    var starterComponentsDir = path.join(starterSrcDir, 'components')

    // Copy pages
    if (fs.existsSync(starterPagesDir)) {
      var destPagesDir = path.join(miniprogramDir, 'pages')
      fs.mkdirSync(destPagesDir, { recursive: true })
      var pageFiles = fs.readdirSync(starterPagesDir)
      for (var p = 0; p < pageFiles.length; p++) {
        var pageSrc = path.join(starterPagesDir, pageFiles[p])
        var pageDest = path.join(destPagesDir, pageFiles[p])
        if (fs.statSync(pageSrc).isFile()) {
          fs.copyFileSync(pageSrc, pageDest)
        }
      }
    }

    // Copy services
    if (fs.existsSync(starterServicesDir)) {
      var destServicesDir = path.join(miniprogramDir, 'services')
      fs.mkdirSync(destServicesDir, { recursive: true })
      var serviceFiles = fs.readdirSync(starterServicesDir)
      for (var s = 0; s < serviceFiles.length; s++) {
        var svcSrc = path.join(starterServicesDir, serviceFiles[s])
        var svcDest = path.join(destServicesDir, serviceFiles[s])
        if (fs.statSync(svcSrc).isFile()) {
          fs.copyFileSync(svcSrc, svcDest)
        }
      }
    }

    // Copy components
    if (fs.existsSync(starterComponentsDir)) {
      var destComponentsDir = path.join(miniprogramDir, 'components')
      fs.mkdirSync(destComponentsDir, { recursive: true })
      var componentFiles = fs.readdirSync(starterComponentsDir)
      for (var c = 0; c < componentFiles.length; c++) {
        var compSrc = path.join(starterComponentsDir, componentFiles[c])
        var compDest = path.join(destComponentsDir, componentFiles[c])
        if (fs.statSync(compSrc).isFile()) {
          fs.copyFileSync(compSrc, compDest)
        }
      }
    }
  }

  console.log('\nProject scaffold created successfully.')
}

if (require.main === module) {
  var args = process.argv.slice(2)
  if (args.indexOf('--help') !== -1) {
    showHelp()
    process.exit(0)
  }
  runInteractive()
} else {
  module.exports = {
    resolveModules: resolveModules,
    getModuleFiles: getModuleFiles,
    categorizeFiles: categorizeFiles,
    loadManifests: loadManifests
  }
}
