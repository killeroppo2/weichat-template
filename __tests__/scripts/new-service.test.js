const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const rootDir = path.resolve(__dirname, '../..')
const scriptPath = path.join(rootDir, 'scripts', 'new-service.js')

describe('scripts/new-service.js', () => {
  const testServiceName = 'test-payment'
  const servicePath = path.join(rootDir, 'miniprogram', 'services', 'modules', `${testServiceName}.js`)
  const testPath = path.join(rootDir, '__tests__', 'services', 'modules', `${testServiceName}.test.js`)

  afterEach(() => {
    if (fs.existsSync(servicePath)) {
      fs.unlinkSync(servicePath)
    }
    if (fs.existsSync(testPath)) {
      fs.unlinkSync(testPath)
    }
  })

  it('should create service module file', () => {
    execSync(`node ${scriptPath} ${testServiceName}`, { cwd: rootDir })

    expect(fs.existsSync(servicePath)).toBe(true)
  })

  it('should create test file', () => {
    execSync(`node ${scriptPath} ${testServiceName}`, { cwd: rootDir })

    expect(fs.existsSync(testPath)).toBe(true)
  })

  it('should replace placeholders with pascal case name', () => {
    execSync(`node ${scriptPath} ${testServiceName}`, { cwd: rootDir })

    const content = fs.readFileSync(servicePath, 'utf8')
    expect(content).toContain('getTestPaymentList')
    expect(content).toContain('getTestPaymentDetail')
    expect(content).not.toContain('__SERVICE_NAME_PASCAL__')
    expect(content).not.toContain('__SERVICE_NAME__')
  })

  it('should generate test file referencing the service', () => {
    execSync(`node ${scriptPath} ${testServiceName}`, { cwd: rootDir })

    const content = fs.readFileSync(testPath, 'utf8')
    expect(content).toContain('getTestPaymentList')
    expect(content).toContain('getTestPaymentDetail')
    expect(content).toContain(testServiceName)
  })

  it('should fail if no name provided', () => {
    expect(() => {
      execSync(`node ${scriptPath}`, { cwd: rootDir, stdio: 'pipe' })
    }).toThrow()
  })

  it('should fail if service already exists', () => {
    execSync(`node ${scriptPath} ${testServiceName}`, { cwd: rootDir })

    expect(() => {
      execSync(`node ${scriptPath} ${testServiceName}`, { cwd: rootDir, stdio: 'pipe' })
    }).toThrow()
  })
})
