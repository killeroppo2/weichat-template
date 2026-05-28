#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

const ROOT_DIR = path.resolve(__dirname, '..')
const MINIPROGRAM_DIR = path.join(ROOT_DIR, 'miniprogram')
const DOCS_DIR = path.join(ROOT_DIR, 'docs', 'api')

/**
 * Extract JSDoc information from file content.
 * @param {string} content - File content
 * @returns {{ description: string, functions: Array }} Extracted documentation
 */
function extractJSDoc(content) {
  var description = ''
  var fileMatch = content.match(/@file\s+(.+)/)
  if (fileMatch) {
    description = fileMatch[1].trim()
  }

  // Also try @module for description
  if (!description) {
    var moduleMatch = content.match(/@module\s+(.+)/)
    if (moduleMatch) {
      description = moduleMatch[1].trim()
    }
  }

  var functions = []
  // Match JSDoc blocks followed by function declarations
  var blockRegex = /\/\*\*([\s\S]*?)\*\/\s*(?:function\s+(\w+)|var\s+(\w+)\s*=\s*function)/g
  var blockMatch

  while ((blockMatch = blockRegex.exec(content)) !== null) {
    var block = blockMatch[1]
    var funcName = blockMatch[2] || blockMatch[3]
    if (!funcName) continue

    var params = []
    var paramRegex = /@param\s+\{([^}]+)\}\s+(\[?\w+\]?)\s*-?\s*(.*)/g
    var paramMatch
    while ((paramMatch = paramRegex.exec(block)) !== null) {
      params.push({
        type: paramMatch[1],
        name: paramMatch[2],
        description: paramMatch[3].trim()
      })
    }

    var returns = null
    var returnsMatch = block.match(/@returns?\s+\{([^}]+)\}\s*(.*)/)
    if (returnsMatch) {
      returns = {
        type: returnsMatch[1],
        description: returnsMatch[2].trim()
      }
    }

    functions.push({
      name: funcName,
      params: params,
      returns: returns
    })
  }

  return { description: description, functions: functions }
}

/**
 * Extract behavior information from file content.
 * @param {string} content - File content
 * @returns {{ data: string[], methods: string[] }} Extracted behavior info
 */
function extractBehaviorInfo(content) {
  var data = []
  var methods = []

  // Extract data properties
  var dataMatch = content.match(/data\s*:\s*\{([^}]*)\}/)
  if (dataMatch) {
    var dataBody = dataMatch[1]
    var dataKeys = dataBody.match(/(\w+)\s*:/g)
    if (dataKeys) {
      data = dataKeys.map(function (k) {
        return k.replace(/\s*:/, '')
      })
    }
  }

  // Extract methods
  var methodsMatch = content.match(/methods\s*:\s*\{([\s\S]*?)\n\s*\}/)
  if (methodsMatch) {
    var methodsBody = methodsMatch[1]
    var methodNames = methodsBody.match(/(\w+)\s*\(/g)
    if (methodNames) {
      methods = methodNames.map(function (m) {
        return m.replace(/\s*\(/, '')
      })
    }
  }

  return { data: data, methods: methods }
}

/**
 * Extract component information from file content.
 * @param {string} content - File content
 * @returns {{ properties: string[], methods: string[] }} Extracted component info
 */
function extractComponentInfo(content) {
  var properties = []
  var methods = []

  // Use a brace-counting approach to extract the properties block
  var propsStart = content.indexOf('properties')
  if (propsStart !== -1) {
    var braceStart = content.indexOf('{', propsStart)
    if (braceStart !== -1) {
      var depth = 0
      var propsEnd = -1
      for (var idx = braceStart; idx < content.length; idx++) {
        if (content[idx] === '{') depth++
        if (content[idx] === '}') {
          depth--
          if (depth === 0) {
            propsEnd = idx
            break
          }
        }
      }
      if (propsEnd !== -1) {
        var propsBody = content.substring(braceStart + 1, propsEnd)
        // Find property names: identifiers followed by : { at the top level of propsBody
        var propDepth = 0
        var propRegex = /(\w+)\s*:\s*[\{A-Z]/g
        var propMatch
        while ((propMatch = propRegex.exec(propsBody)) !== null) {
          // Check we're at depth 0 in propsBody
          var before = propsBody.substring(0, propMatch.index)
          var localDepth = 0
          for (var ci = 0; ci < before.length; ci++) {
            if (before[ci] === '{') localDepth++
            if (before[ci] === '}') localDepth--
          }
          if (localDepth === 0) {
            var propName = propMatch[1]
            if (propName !== 'type' && propName !== 'value' && propName !== 'observer') {
              properties.push(propName)
            }
          }
        }
      }
    }
  }

  // Use a brace-counting approach for methods block
  var methodsStart = content.indexOf('methods')
  if (methodsStart !== -1) {
    var mBraceStart = content.indexOf('{', methodsStart)
    if (mBraceStart !== -1) {
      var mDepth = 0
      var methodsEnd = -1
      for (var mIdx = mBraceStart; mIdx < content.length; mIdx++) {
        if (content[mIdx] === '{') mDepth++
        if (content[mIdx] === '}') {
          mDepth--
          if (mDepth === 0) {
            methodsEnd = mIdx
            break
          }
        }
      }
      if (methodsEnd !== -1) {
        var methodsBody = content.substring(mBraceStart + 1, methodsEnd)
        // Find method names at depth 0
        var methodRegex = /(\w+)\s*\(/g
        var methodMatch
        while ((methodMatch = methodRegex.exec(methodsBody)) !== null) {
          var mBefore = methodsBody.substring(0, methodMatch.index)
          var mLocalDepth = 0
          for (var mci = 0; mci < mBefore.length; mci++) {
            if (mBefore[mci] === '{') mLocalDepth++
            if (mBefore[mci] === '}') mLocalDepth--
          }
          if (mLocalDepth === 0) {
            var mName = methodMatch[1]
            if (mName !== 'function') {
              methods.push(mName)
            }
          }
        }
      }
    }
  }

  return { properties: properties, methods: methods }
}

/**
 * Generate markdown documentation for a module.
 * @param {string} moduleName - Name of the module
 * @param {string} type - Type of module (util, behavior, component)
 * @param {Object} info - Extracted info object
 * @returns {string} Markdown content
 */
function generateMarkdown(moduleName, type, info) {
  var lines = []
  lines.push('# ' + moduleName)
  lines.push('')

  if (type === 'util') {
    if (info.description) {
      lines.push(info.description)
      lines.push('')
    }
    if (info.functions.length > 0) {
      lines.push('## Functions')
      lines.push('')
      info.functions.forEach(function (func) {
        lines.push('### `' + func.name + '`')
        lines.push('')
        if (func.params.length > 0) {
          lines.push('**Parameters:**')
          lines.push('')
          func.params.forEach(function (p) {
            lines.push(
              '- `' + p.name + '` (`' + p.type + '`)' +
              (p.description ? ' - ' + p.description : '')
            )
          })
          lines.push('')
        }
        if (func.returns) {
          lines.push(
            '**Returns:** `' +
              func.returns.type +
              '`' +
              (func.returns.description
                ? ' - ' + func.returns.description
                : '')
          )
          lines.push('')
        }
      })
    }
  } else if (type === 'behavior') {
    if (info.data.length > 0) {
      lines.push('## Data')
      lines.push('')
      info.data.forEach(function (d) {
        lines.push('- `' + d + '`')
      })
      lines.push('')
    }
    if (info.methods.length > 0) {
      lines.push('## Methods')
      lines.push('')
      info.methods.forEach(function (m) {
        lines.push('- `' + m + '()`')
      })
      lines.push('')
    }
  } else if (type === 'component') {
    if (info.properties.length > 0) {
      lines.push('## Properties')
      lines.push('')
      info.properties.forEach(function (prop) {
        lines.push('- `' + prop + '`')
      })
      lines.push('')
    }
    if (info.methods.length > 0) {
      lines.push('## Methods')
      lines.push('')
      info.methods.forEach(function (m) {
        lines.push('- `' + m + '()`')
      })
      lines.push('')
    }
  }

  return lines.join('\n')
}

function cleanDocsDir() {
  if (fs.existsSync(DOCS_DIR)) {
    var files = fs.readdirSync(DOCS_DIR)
    files.forEach(function (f) {
      fs.unlinkSync(path.join(DOCS_DIR, f))
    })
  } else {
    fs.mkdirSync(DOCS_DIR, { recursive: true })
  }
}

function processUtils(toc) {
  var utilsDir = path.join(MINIPROGRAM_DIR, 'utils')
  if (!fs.existsSync(utilsDir)) return
  var utilFiles = fs.readdirSync(utilsDir).filter(function (f) {
    return f.endsWith('.js')
  })
  utilFiles.forEach(function (fileName) {
    var filePath = path.join(utilsDir, fileName)
    var content = fs.readFileSync(filePath, 'utf8')
    var info = extractJSDoc(content)
    var modName = fileName.replace('.js', '')
    var md = generateMarkdown(modName, 'util', info)
    var mdFile = modName + '.md'
    fs.writeFileSync(path.join(DOCS_DIR, mdFile), md)
    toc.push({ name: modName, file: mdFile, type: 'util' })
  })
}

function processBehaviors(toc) {
  var behaviorsDir = path.join(MINIPROGRAM_DIR, 'behaviors')
  if (!fs.existsSync(behaviorsDir)) return
  var behaviorFiles = fs.readdirSync(behaviorsDir).filter(function (f) {
    return f.endsWith('.js')
  })
  behaviorFiles.forEach(function (fileName) {
    var filePath = path.join(behaviorsDir, fileName)
    var content = fs.readFileSync(filePath, 'utf8')
    var info = extractBehaviorInfo(content)
    var modName = fileName.replace('.js', '')
    var md = generateMarkdown(modName, 'behavior', info)
    var mdFile = modName + '.md'
    fs.writeFileSync(path.join(DOCS_DIR, mdFile), md)
    toc.push({ name: modName, file: mdFile, type: 'behavior' })
  })
}

function processComponents(toc) {
  var componentsDir = path.join(MINIPROGRAM_DIR, 'components')
  if (!fs.existsSync(componentsDir)) return
  var componentDirs = fs.readdirSync(componentsDir).filter(function (d) {
    return fs.statSync(path.join(componentsDir, d)).isDirectory()
  })
  componentDirs.forEach(function (dirName) {
    var indexPath = path.join(componentsDir, dirName, 'index.js')
    if (!fs.existsSync(indexPath)) return
    var content = fs.readFileSync(indexPath, 'utf8')
    var info = extractComponentInfo(content)
    var md = generateMarkdown(dirName, 'component', info)
    var mdFile = dirName + '.md'
    fs.writeFileSync(path.join(DOCS_DIR, mdFile), md)
    toc.push({ name: dirName, file: mdFile, type: 'component' })
  })
}

function generateIndex(toc) {
  var indexLines = []
  indexLines.push('# API Documentation')
  indexLines.push('')

  var utils = toc.filter(function (t) { return t.type === 'util' })
  var behaviors = toc.filter(function (t) { return t.type === 'behavior' })
  var components = toc.filter(function (t) { return t.type === 'component' })

  if (utils.length > 0) {
    indexLines.push('## Utils')
    indexLines.push('')
    utils.forEach(function (u) {
      indexLines.push('- [' + u.name + '](./' + u.file + ')')
    })
    indexLines.push('')
  }

  if (behaviors.length > 0) {
    indexLines.push('## Behaviors')
    indexLines.push('')
    behaviors.forEach(function (b) {
      indexLines.push('- [' + b.name + '](./' + b.file + ')')
    })
    indexLines.push('')
  }

  if (components.length > 0) {
    indexLines.push('## Components')
    indexLines.push('')
    components.forEach(function (c) {
      indexLines.push('- [' + c.name + '](./' + c.file + ')')
    })
    indexLines.push('')
  }

  fs.writeFileSync(path.join(DOCS_DIR, 'index.md'), indexLines.join('\n'))
}

function main() {
  console.log('Generating API documentation...')
  cleanDocsDir()

  var toc = []
  processUtils(toc)
  processBehaviors(toc)
  processComponents(toc)
  generateIndex(toc)

  console.log('Generated ' + toc.length + ' documentation files in docs/api/')
}

if (require.main === module) {
  main()
}

module.exports = {
  extractJSDoc,
  extractBehaviorInfo,
  extractComponentInfo,
  generateMarkdown
}
