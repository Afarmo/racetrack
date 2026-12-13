import { defineConfig } from 'vite-plus';

export default defineConfig({
  fmt: {
    singleQuote: true,
    semi: true,
    tabWidth: 2,
    printWidth: 100,
    ignorePatterns: ['AI_LOG*.md'],
  },

  lint: {
    options: {
      typeAware: false,
      typeCheck: false,
    },

    env: {
      es2022: true,
      node: true,
    },

    overrides: [
      {
        files: ['src/client/**/*.js'],
        env: {
          browser: true,
          node: false,
        },
      },
    ],

    rules: {
      'no-debugger': 'error',
      'no-unused-vars': 'warn',
    },
  },
});
