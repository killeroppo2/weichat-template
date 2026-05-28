const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const rootDir = path.resolve(__dirname, '../..')
const scriptPath = path.join(rootDir, 'scripts', 'new-component.js')

describe('scripts/new-component.js', () => {
  const testComponentName = 'test-widget'
  const componentDir = path.join(rootDir, 'miniprogram', 'components', testComponentName)

  afterEach(() => {
    if (fs.existsSync(componentDir)) {
      fs.rmSync(componentDir, { recursive: true })
    }
  })

  it('should create component with 4 files', () => {
    execSync(`node ${scriptPath} ${testComponentName}`, { cwd: rootDir })

    expect(fs.existsSync(path.join(componentDir, 'index.js'))).toBe(true)
    expect(fs.existsSync(path.join(componentDir, 'index.json'))).toBe(true)
    expect(fs.existsSync(path.join(componentDir, 'index.wxml'))).toBe(true)
    expect(fs.existsSync(path.join(componentDir, 'index.wxss'))).toBe(true)
  })

  it('should replace component name placeholder in wxml', () => {
    execSync(`node ${scriptPath} ${testComponentName}`, { cwd: rootDir })

    const wxml = fs.readFileSync(path.join(componentDir, 'index.wxml'), 'utf8')
    expect(wxml).toContain(testComponentName)
    expect(wxml).not.toContain('__COMPONENT_NAME__')
  })

  it('should replace component name placeholder in wxss', () => {
    execSync(`node ${scriptPath} ${testComponentName}`, { cwd: rootDir })

    const wxss = fs.readFileSync(path.join(componentDir, 'index.wxss'), 'utf8')
    expect(wxss).toContain(testComponentName)
  })

  it('should create valid JSON config', () => {
    execSync(`node ${scriptPath} ${testComponentName}`, { cwd: rootDir })

    const json = JSON.parse(fs.readFileSync(path.join(componentDir, 'index.json'), 'utf8'))
    expect(json.component).toBe(true)
    expect(json.usingComponents).toEqual({})
  })

  it('should fail if no name provided', () => {
    expect(() => {
      execSync(`node ${scriptPath}`, { cwd: rootDir, stdio: 'pipe' })
    }).toThrow()
  })

  it('should fail if component already exists', () => {
    execSync(`node ${scriptPath} ${testComponentName}`, { cwd: rootDir })

    expect(() => {
      execSync(`node ${scriptPath} ${testComponentName}`, { cwd: rootDir, stdio: 'pipe' })
    }).toThrow()
  })
})
