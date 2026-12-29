import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['api-test-results', 'test-results', '.vercel', 'dist', 'playwright-report', 'test-results'] },
  ...tseslint.configs.recommended,
  { files: ['src/**/*.{ts,tsx}'], ...reactHooks.configs.flat.recommended },
  {
    files: ['src/search/**/*.ts'],
    rules: {
      // The engine must stay usable without a browser.
      'no-restricted-imports': ['error', { patterns: ['react', 'react-dom', '**/components/*', '**/hooks/*'] }],
      'no-restricted-globals': ['error', 'window', 'document', 'navigator', 'localStorage'],
    },
  },
)
