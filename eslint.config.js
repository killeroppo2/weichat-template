const js = require('@eslint/js')

module.exports = [
  js.configs.recommended,
  {
    files: ['miniprogram/**/*.js', 'scripts/**/*.js'],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'commonjs',
      globals: {
        // Node/CommonJS
        require: 'readonly',
        module: 'readonly',
        exports: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        process: 'readonly',
        console: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        Promise: 'readonly',
        Buffer: 'readonly',
        // WeChat miniprogram globals
        wx: 'readonly',
        getCurrentPages: 'readonly',
        Behavior: 'readonly',
        Component: 'readonly',
        Page: 'readonly',
        App: 'readonly',
        getApp: 'readonly',
        // Other mini-program platform globals
        my: 'readonly',
        tt: 'readonly'
      }
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
      'no-undef': 'error'
    }
  }
]
