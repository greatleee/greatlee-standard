// Flat config. Boundaries are default-disallow (allowlist exceptions). Globs are relative to
// this file (the frontend root). eslint-config-prettier is LAST (B8) — it only turns off
// conflicting rules; we do NOT run prettier through eslint (no eslint-plugin-prettier).
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import importPlugin from 'eslint-plugin-import';
import checkFile from 'eslint-plugin-check-file';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: true } },
    plugins: { import: importPlugin, 'check-file': checkFile },
    rules: {
      // C4: discriminated-union exhaustiveness (pairs with tsconfig strict).
      '@typescript-eslint/switch-exhaustiveness-check': 'error',

      // A15: one-way boundaries, default-disallow. shared -> features/app forbidden;
      // features -> app forbidden; cross-feature import only via a feature's public index.
      'import/no-restricted-paths': ['error', {
        zones: [
          { target: './src/shared', from: './src/features' },
          { target: './src/shared', from: './src/app' },
          { target: './src/features', from: './src/app' },
          {
            target: './src/features/!(*)/**',
            from: './src/features',
            except: ['./index.ts'],
            message: 'Import another feature only through its public index.ts',
          },
        ],
      }],

      // C1 / C9: domain & UI view types must not use codegen-contract suffixes.
      'no-restricted-syntax': ['error', {
        selector: ':matches(TSInterfaceDeclaration, TSTypeAliasDeclaration)[id.name=/(?:Response|Request|Dto)$/]',
        message: '*Response/*Request/*Dto are codegen-contract-only; name domain/UI types meaningfully (C1/C9).',
      }],
    },
  },

  // A16: domain is zod-free and may not import generated contract types/zod.
  {
    files: ['src/features/*/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        paths: [{ name: 'zod', message: 'Domain is zod-free (A16). Parse at the api boundary.' }],
        patterns: [{ group: ['**/api/**', '**/contract/**'], message: 'Domain must not import generated contract types/zod (A16 dual-schema).' }],
      }],
    },
  },

  // C9: filename conventions — components PascalCase, everything else camelCase.
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'check-file/filename-naming-convention': ['error', {
        '**/*.tsx': 'PASCAL_CASE',
        '**/*.ts': 'CAMEL_CASE',
      }, { ignoreMiddleExtensions: true }],
    },
  },

  // Tests are exempt from boundary/purity restrictions (A7).
  { files: ['**/tests/**', '**/*.test.{ts,tsx}'], rules: { 'import/no-restricted-paths': 'off', 'no-restricted-imports': 'off' } },

  prettier,
);
