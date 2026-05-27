const fs = require('fs')
const path = require('path')

const raw = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'AUDITORIA_BANCO_RAW.json'), 'utf-8'))

// Extrair tabelas e colunas do banco (schema public)
const dbTables = {}
raw.colunas.filter(c => c.table_schema === 'public').forEach(c => {
  if (!dbTables[c.table_name]) dbTables[c.table_name] = []
  dbTables[c.table_name].push(c.column_name)
})

// Extrair tabelas e colunas do db-types.ts via regex simples
const dbTypesPath = path.join(__dirname, '..', 'lib', 'db-types.ts')
const dbTypesSrc = fs.readFileSync(dbTypesPath, 'utf-8')

const typesTables = {}
const tableRegex = /(\w+):\s*\{\s*Row:/g
let match
while ((match = tableRegex.exec(dbTypesSrc)) !== null) {
  const tableName = match[1]
  // Encontrar o bloco Row para esta tabela
  const startIdx = match.index
  const rowMatch = dbTypesSrc.slice(startIdx).match(/Row:\s*\{([\s\S]*?)\n\s*\}/)
  if (rowMatch) {
    const rowBlock = rowMatch[1]
    const colMatches = [...rowBlock.matchAll(/(\w+):\s/g)]
    typesTables[tableName] = colMatches.map(m => m[1])
  }
}

// Extrair referências de from('table') no código
const { execSync } = require('child_process')
const grepOutput = execSync(
  `grep -rh "from('" /Users/carolina/Music/Valentine-s_Day/valentine-nextjs/app --include="*.ts" --include="*.tsx" | grep -o "from('[^']*')" | sort -u`,
  { encoding: 'utf-8' }
)
const codeTables = [...grepOutput.matchAll(/from\('([^']+)'\)/g)].map(m => m[1])
const uniqueCodeTables = [...new Set(codeTables)]

console.log('=== ANÁLISE DE COERÊNCIA: BANCO vs DB-TYPES vs CÓDIGO ===\n')

// 1. Tabelas no banco mas não no db-types
const dbOnlyTables = Object.keys(dbTables).filter(t => !typesTables[t])
console.log('1. TABELAS NO BANCO mas NÃO no db-types.ts:')
if (dbOnlyTables.length) {
  dbOnlyTables.forEach(t => console.log(`   - ${t}`))
} else {
  console.log('   (nenhuma)')
}

// 2. Tabelas no db-types mas não no banco
const typesOnlyTables = Object.keys(typesTables).filter(t => !dbTables[t])
console.log('\n2. TABELAS no db-types.ts mas NÃO no BANCO:')
if (typesOnlyTables.length) {
  typesOnlyTables.forEach(t => console.log(`   - ${t}`))
} else {
  console.log('   (nenhuma)')
}

// 3. Tabelas usadas no código mas não no banco
const codeOnlyTables = uniqueCodeTables.filter(t => !dbTables[t])
console.log('\n3. TABELAS usadas no CÓDIGO mas NÃO no BANCO:')
if (codeOnlyTables.length) {
  codeOnlyTables.forEach(t => console.log(`   - ${t}`))
} else {
  console.log('   (nenhuma)')
}

// 4. Tabelas usadas no código mas não no db-types
const codeNotInTypes = uniqueCodeTables.filter(t => !typesTables[t] && dbTables[t])
console.log('\n4. TABELAS usadas no CÓDIGO e existem no BANCO, mas NÃO no db-types.ts:')
if (codeNotInTypes.length) {
  codeNotInTypes.forEach(t => console.log(`   - ${t}`))
} else {
  console.log('   (nenhuma)')
}

// 5. Divergência de colunas (tabelas presentes em ambos)
console.log('\n5. DIVERGÊNCIA DE COLUNAS (banco vs db-types.ts):')
const commonTables = Object.keys(dbTables).filter(t => typesTables[t])
let hasColDiff = false
commonTables.forEach(t => {
  const dbCols = dbTables[t].sort()
  const typeCols = (typesTables[t] || []).sort()
  const onlyInDb = dbCols.filter(c => !typeCols.includes(c))
  const onlyInTypes = typeCols.filter(c => !dbCols.includes(c))
  if (onlyInDb.length || onlyInTypes.length) {
    hasColDiff = true
    console.log(`\n   [${t}]`)
    if (onlyInDb.length) console.log(`      No banco, FALTAM no db-types: ${onlyInDb.join(', ')}`)
    if (onlyInTypes.length) console.log(`      No db-types, FALTAM no banco: ${onlyInTypes.join(', ')}`)
  }
})
if (!hasColDiff) {
  console.log('   (nenhuma divergência encontrada)')
}

// 6. Resumo
console.log('\n=== RESUMO ===')
console.log(`Tabelas no banco (public): ${Object.keys(dbTables).length}`)
console.log(`Tabelas no db-types.ts: ${Object.keys(typesTables).length}`)
console.log(`Tabelas usadas no código: ${uniqueCodeTables.length}`)
console.log(`Divergências críticas: ${dbOnlyTables.length + typesOnlyTables.length + codeOnlyTables.length}`)
