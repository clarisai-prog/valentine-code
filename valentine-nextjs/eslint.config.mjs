import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// FlatCompat permite usar configs legados (extends: 'next/...') no flat config do ESLint 9+.
const compat = new FlatCompat({ baseDirectory: __dirname })

const config = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    // `scripts/**` são utilitários Node em CommonJS (migrações/auditorias) rodados
    // via `node scripts/x.js`; não fazem parte da superfície de lint do app (o
    // `npm run lint` já usa --ext .ts,.tsx). Espelhamos esse ignore no flat config
    // usado pelo CI para não quebrar em `require()`.
    // `notas/**` guarda planos/auditorias e temas vendored (ex.: o .CLEAN do casamento,
    // com JS minificado do Tilda). É gitignored → ausente no CI; ignorá-lo aqui faz o
    // `npm run lint` local refletir o CI em vez de tropeçar nesses arquivos.
    ignores: ['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'node_modules/**', 'scripts/**', 'notas/**'],
  },
  {
    rules: {
      // Permite no-console em logger.ts; em outros casos prefira o logger estruturado.
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
]

export default config
