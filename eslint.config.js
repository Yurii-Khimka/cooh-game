import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'prototype', 'docs', 'discovering'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  { files: ['src/**/*.ts'], languageOptions: { globals: globals.browser } },
  {
    files: ['scripts/**', 'tests/browser/**', 'tests/account/**'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    files: ['scripts/offlineWorker.js'],
    languageOptions: { globals: { ...globals.serviceworker, __FILES__: 'readonly' } },
  },
  {
    // The rules of the game must run without a screen: in tests and later on the server.
    files: ['src/rules/**/*.ts'],
    languageOptions: {
      globals: Object.fromEntries(Object.keys(globals.browser).map((name) => [name, 'off'])),
    },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['pixi.js', 'pixi.js/*', '**/view/**', '**/app/**', '**/dev/**'],
              message: 'Rules do not know about drawing.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        'window',
        'document',
        'navigator',
        'localStorage',
        'performance',
        'requestAnimationFrame',
      ],
    },
  },
)
