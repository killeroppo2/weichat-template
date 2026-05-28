const {
  extractJSDoc,
  extractBehaviorInfo,
  extractComponentInfo,
  generateMarkdown
} = require('../../scripts/generate-docs')

describe('generate-docs', () => {
  describe('extractJSDoc', () => {
    it('should extract @file description', () => {
      const content = [
        '/**',
        ' * @file Utility for managing WebSocket connections.',
        ' */',
        'function connect() {}'
      ].join('\n')
      const result = extractJSDoc(content)
      expect(result.description).toBe(
        'Utility for managing WebSocket connections.'
      )
    })

    it('should extract function with params and returns', () => {
      const content = [
        '/**',
        ' * Create a connection.',
        ' * @param {string} url - The URL',
        ' * @param {Object} options - Configuration',
        ' * @returns {Object} The connection instance',
        ' */',
        'function createConnection(url, options) {}'
      ].join('\n')
      const result = extractJSDoc(content)
      expect(result.functions).toHaveLength(1)
      expect(result.functions[0].name).toBe('createConnection')
      expect(result.functions[0].params).toHaveLength(2)
      expect(result.functions[0].params[0]).toEqual({
        type: 'string',
        name: 'url',
        description: 'The URL'
      })
      expect(result.functions[0].returns).toEqual({
        type: 'Object',
        description: 'The connection instance'
      })
    })

    it('should extract multiple functions', () => {
      const content = [
        '/**',
        ' * @param {string} name - Name',
        ' * @returns {void}',
        ' */',
        'function greet(name) {}',
        '',
        '/**',
        ' * @returns {number} Count',
        ' */',
        'function getCount() {}'
      ].join('\n')
      const result = extractJSDoc(content)
      expect(result.functions).toHaveLength(2)
      expect(result.functions[0].name).toBe('greet')
      expect(result.functions[1].name).toBe('getCount')
    })

    it('should handle file with no JSDoc', () => {
      const content = 'function helper() { return 1 }'
      const result = extractJSDoc(content)
      expect(result.description).toBe('')
      expect(result.functions).toEqual([])
    })

    it('should extract @module as description fallback', () => {
      const content = [
        '/**',
        ' * @module utils/helper',
        ' */'
      ].join('\n')
      const result = extractJSDoc(content)
      expect(result.description).toBe('utils/helper')
    })
  })

  describe('extractBehaviorInfo', () => {
    it('should extract data and methods', () => {
      const content = [
        'module.exports = Behavior({',
        '  data: {',
        '    loading: false,',
        '    error: null',
        '  },',
        '  methods: {',
        '    fetchData() {},',
        '    handleError(err) {}',
        '  }',
        '})'
      ].join('\n')
      const result = extractBehaviorInfo(content)
      expect(result.data).toEqual(['loading', 'error'])
      expect(result.methods).toEqual(['fetchData', 'handleError'])
    })

    it('should handle behavior with no data', () => {
      const content = [
        'module.exports = Behavior({',
        '  methods: {',
        '    doSomething() {}',
        '  }',
        '})'
      ].join('\n')
      const result = extractBehaviorInfo(content)
      expect(result.data).toEqual([])
      expect(result.methods).toEqual(['doSomething'])
    })

    it('should handle behavior with no methods', () => {
      const content = [
        'module.exports = Behavior({',
        '  data: {',
        '    count: 0',
        '  }',
        '})'
      ].join('\n')
      const result = extractBehaviorInfo(content)
      expect(result.data).toEqual(['count'])
      expect(result.methods).toEqual([])
    })
  })

  describe('extractComponentInfo', () => {
    it('should extract properties and methods', () => {
      const content = [
        'Component({',
        '  properties: {',
        '    title: {',
        '      type: String',
        '    },',
        '    count: {',
        '      type: Number',
        '    }',
        '  },',
        '  methods: {',
        '    onTap() {},',
        '    refresh() {}',
        '  }',
        '})'
      ].join('\n')
      const result = extractComponentInfo(content)
      expect(result.properties).toEqual(['title', 'count'])
      expect(result.methods).toEqual(['onTap', 'refresh'])
    })

    it('should handle component with no methods', () => {
      const content = [
        'Component({',
        '  properties: {',
        '    label: {',
        '      type: String',
        '    }',
        '  }',
        '})'
      ].join('\n')
      const result = extractComponentInfo(content)
      expect(result.properties).toEqual(['label'])
      expect(result.methods).toEqual([])
    })

    it('should handle component with no properties', () => {
      const content = [
        'Component({',
        '  methods: {',
        '    init() {}',
        '  }',
        '})'
      ].join('\n')
      const result = extractComponentInfo(content)
      expect(result.properties).toEqual([])
      expect(result.methods).toEqual(['init'])
    })
  })

  describe('generateMarkdown', () => {
    it('should generate markdown for a util module', () => {
      const info = {
        description: 'A test utility',
        functions: [
          {
            name: 'doStuff',
            params: [{ type: 'string', name: 'input', description: 'The input' }],
            returns: { type: 'boolean', description: 'Success' }
          }
        ]
      }
      const md = generateMarkdown('test-util', 'util', info)
      expect(md).toContain('# test-util')
      expect(md).toContain('A test utility')
      expect(md).toContain('### `doStuff`')
      expect(md).toContain('`input` (`string`) - The input')
      expect(md).toContain('**Returns:** `boolean` - Success')
    })

    it('should generate markdown for a behavior', () => {
      const info = {
        data: ['loading', 'items'],
        methods: ['fetchItems', 'reset']
      }
      const md = generateMarkdown('list-page', 'behavior', info)
      expect(md).toContain('# list-page')
      expect(md).toContain('## Data')
      expect(md).toContain('`loading`')
      expect(md).toContain('## Methods')
      expect(md).toContain('`fetchItems()`')
    })

    it('should generate markdown for a component', () => {
      const info = {
        properties: ['title', 'visible'],
        methods: ['show', 'hide']
      }
      const md = generateMarkdown('app-modal', 'component', info)
      expect(md).toContain('# app-modal')
      expect(md).toContain('## Properties')
      expect(md).toContain('`title`')
      expect(md).toContain('## Methods')
      expect(md).toContain('`show()`')
    })

    it('should handle util with no functions', () => {
      const info = { description: '', functions: [] }
      const md = generateMarkdown('empty', 'util', info)
      expect(md).toContain('# empty')
      expect(md).not.toContain('## Functions')
    })
  })
})
