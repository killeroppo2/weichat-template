#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

var rootDir = path.resolve(__dirname, '..')
var manifestsDir = path.join(rootDir, 'miniprogram', 'manifests')
var miniprogramDir = path.join(rootDir, 'miniprogram')

function parseManifests(dir) {
  var files = fs.readdirSync(dir).filter(function (f) {
    return f.endsWith('.json')
  })
  var manifests = []
  for (var i = 0; i < files.length; i++) {
    var content = fs.readFileSync(path.join(dir, files[i]), 'utf8')
    manifests.push(JSON.parse(content))
  }
  return manifests
}

function buildDependencyGraph(manifests) {
  var dependents = {}
  var dependencies = {}
  for (var i = 0; i < manifests.length; i++) {
    var m = manifests[i]
    dependencies[m.name] = m.depends || []
    if (!dependents[m.name]) {
      dependents[m.name] = []
    }
    for (var j = 0; j < m.depends.length; j++) {
      var dep = m.depends[j]
      if (!dependents[dep]) {
        dependents[dep] = []
      }
      dependents[dep].push(m.name)
    }
  }
  return { dependents: dependents, dependencies: dependencies }
}

function checkModuleStatus(manifests, baseDir) {
  var results = []
  for (var i = 0; i < manifests.length; i++) {
    var m = manifests[i]
    var fileStatuses = []
    var allPresent = true
    for (var j = 0; j < m.files.length; j++) {
      var filePath = path.join(baseDir, m.files[j])
      var exists = fs.existsSync(filePath)
      fileStatuses.push({ file: m.files[j], exists: exists })
      if (!exists) {
        allPresent = false
      }
    }
    results.push({
      name: m.name,
      status: allPresent ? 'present' : 'missing',
      files: fileStatuses
    })
  }
  return results
}

function calculateImpact(moduleName, graph) {
  var directDependents = graph.dependents[moduleName] || []
  var allAffected = []
  var visited = {}
  var queue = directDependents.slice()
  while (queue.length > 0) {
    var current = queue.shift()
    if (!visited[current]) {
      visited[current] = true
      allAffected.push(current)
      var next = graph.dependents[current] || []
      for (var i = 0; i < next.length; i++) {
        if (!visited[next[i]]) {
          queue.push(next[i])
        }
      }
    }
  }
  return {
    module: moduleName,
    directDependents: directDependents,
    allAffected: allAffected
  }
}

function validateDependencyGraph(manifests, _graph) {
  var issues = []
  var moduleNames = {}
  for (var i = 0; i < manifests.length; i++) {
    moduleNames[manifests[i].name] = true
  }
  for (var j = 0; j < manifests.length; j++) {
    var m = manifests[j]
    for (var k = 0; k < m.depends.length; k++) {
      if (!moduleNames[m.depends[k]]) {
        issues.push({
          module: m.name,
          type: 'missing_dependency',
          detail: 'Depends on "' + m.depends[k] + '" which has no manifest'
        })
      }
    }
  }
  return issues
}

function run() {
  var manifests = parseManifests(manifestsDir)
  var graph = buildDependencyGraph(manifests)
  var statuses = checkModuleStatus(manifests, miniprogramDir)
  var issues = validateDependencyGraph(manifests, graph)

  console.log('\nModule Manifest Check')
  console.log('====================\n')

  console.log('Modules (' + manifests.length + '):\n')
  console.log(
    padRight('Name', 20) + padRight('Status', 10) + padRight('Depends On', 30) + 'Depended By'
  )
  console.log(padRight('-', 20, '-') + padRight('-', 10, '-') + padRight('-', 30, '-') + '--------')

  for (var i = 0; i < statuses.length; i++) {
    var s = statuses[i]
    var m = manifests[i]
    var deps = m.depends.join(', ') || '(none)'
    var dependents = (graph.dependents[m.name] || []).join(', ') || '(none)'
    console.log(padRight(s.name, 20) + padRight(s.status, 10) + padRight(deps, 30) + dependents)
  }

  if (issues.length > 0) {
    console.log('\nIssues Found (' + issues.length + '):\n')
    for (var j = 0; j < issues.length; j++) {
      console.log('  [' + issues[j].type + '] ' + issues[j].module + ': ' + issues[j].detail)
    }
    process.exit(1)
  } else {
    console.log('\nNo issues found. Dependency graph is valid.\n')
    process.exit(0)
  }
}

function padRight(str, len, ch) {
  ch = ch || ' '
  while (str.length < len) {
    str += ch
  }
  return str
}

if (require.main === module) {
  run()
} else {
  module.exports = {
    parseManifests: parseManifests,
    buildDependencyGraph: buildDependencyGraph,
    checkModuleStatus: checkModuleStatus,
    calculateImpact: calculateImpact,
    validateDependencyGraph: validateDependencyGraph
  }
}
