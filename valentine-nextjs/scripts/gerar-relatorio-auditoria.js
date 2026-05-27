const fs = require('fs')
const path = require('path')

const raw = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'AUDITORIA_BANCO_RAW.json'), 'utf-8'))

// Helper: contar ocorrências
const countBy = (arr, key) => arr.reduce((acc, item) => {
  acc[item[key]] = (acc[item[key]] || 0) + 1
  return acc
}, {})

// Filtrar apenas schema public para análise principal
const publicTables = raw.tabelas.filter(t => t.table_schema === 'public')
const publicColumns = raw.colunas.filter(c => c.table_schema === 'public')
const publicIndexes = raw.indices.filter(i => i.schemaname === 'public')
const publicPolicies = raw.politicas.filter(p => p.schemaname === 'public')
const publicConstraints = raw.constraints.filter(c => {
  const tn = String(c.table_name || '')
  return !tn.startsWith('pg_') && !tn.startsWith('auth.') && !tn.startsWith('storage.')
})

// Tabelas vazias no public
const emptyPublicTables = publicTables.filter(t => t.row_count === 0).map(t => t.table_name)

// Tabelas com poucos registros (< 5)
const lowCountTables = publicTables.filter(t => t.row_count !== null && t.row_count > 0 && t.row_count < 5).map(t => `${t.table_name} (${t.row_count})`)

// Colunas que podem ser legado (naming)
const legacyColumnPatterns = ['_old', '_tmp', '_backup', 'temp_', 'deprecated', 'legacy']
const suspiciousColumns = publicColumns.filter(c =>
  legacyColumnPatterns.some(p => c.column_name.toLowerCase().includes(p))
)

// Políticas por tabela
const policiesByTable = {}
publicPolicies.forEach(p => {
  policiesByTable[p.tablename] = (policiesByTable[p.tablename] || 0) + 1
})

// Tabelas sem políticas RLS
const tablesWithoutRLS = publicTables.filter(t => !policiesByTable[t.table_name]).map(t => t.table_name)

// Índices por tabela
const indexesByTable = {}
publicIndexes.forEach(i => {
  indexesByTable[i.tablename] = (indexesByTable[i.tablename] || 0) + 1
})

// Tabelas sem índices explícitos (além de PK)
const tablesWithoutIndexes = publicTables.filter(t => !indexesByTable[t.table_name]).map(t => t.table_name)

// Extensões
const extensionsList = raw.extensoes.map(e => `- ${e.extname} (v${e.extversion}, schema: ${e.schema_name})`).join('\n')

// Funções
const functionsList = raw.funcoes.map(f => `- ${f.routine_name} (${f.routine_type}, retorna: ${f.data_type})`).join('\n')

// Triggers
const triggersList = raw.triggers.map(t => `- ${t.trigger_name} ON ${t.table_name} (${t.event_manipulation})`).join('\n')

// Buckets
const bucketsList = raw.storageBuckets.map(b => `- ${b.name} (public: ${b.public})`).join('\n')

// Constraints por tipo
const constraintTypes = {}
publicConstraints.forEach(c => {
  const typeMap = { p: 'PRIMARY KEY', f: 'FOREIGN KEY', u: 'UNIQUE', c: 'CHECK', x: 'EXCLUSION' }
  const label = typeMap[c.contype] || c.contype
  constraintTypes[label] = (constraintTypes[label] || 0) + 1
})

const md = `# Auditoria Completa do Banco de Dados Supabase

> Data: ${new Date().toISOString().split('T')[0]}\n> Projeto: Espaço AmOri\n> Ambiente: Produção (Supabase)\n
---

## 1. Resumo Executivo

| Métrica | Valor |
|---------|-------|
| Tabelas (public) | ${publicTables.length} |
| Colunas (public) | ${publicColumns.length} |
| Índices (public) | ${publicIndexes.length} |
| Políticas RLS (public) | ${publicPolicies.length} |
| Constraints (public) | ${publicConstraints.length} |
| Extensões | ${raw.extensoes.length} |
| Funções | ${raw.funcoes.length} |
| Triggers | ${raw.triggers.length} |
| Storage Buckets | ${raw.storageBuckets.length} |

### ⚠️ Alertas de Limpeza

- **Tabelas vazias (0 registros):** ${emptyPublicTables.length > 0 ? emptyPublicTables.join(', ') : 'Nenhuma'}
- **Tabelas com poucos registros (< 5):** ${lowCountTables.length > 0 ? lowCountTables.join(', ') : 'Nenhuma'}
- **Tabelas sem políticas RLS:** ${tablesWithoutRLS.length > 0 ? tablesWithoutRLS.join(', ') : 'Nenhuma'}
- **Tabelas sem índices explícitos:** ${tablesWithoutIndexes.length > 0 ? tablesWithoutIndexes.join(', ') : 'Nenhuma'}
${suspiciousColumns.length > 0 ? `- **Colunas com naming suspeito (legado):** ${suspiciousColumns.map(c => `${c.table_name}.${c.column_name}`).join(', ')}` : ''}

---

## 2. Tabelas do Schema Public

| Tabela | Registros | Tipo |
|--------|-----------|------|
${publicTables.map(t => `| ${t.table_name} | ${t.row_count ?? '?'} | ${t.table_type} |`).join('\n')}

### Observações
${emptyPublicTables.length > 0 ? `- Tabelas vazias podem ser de funcionalidades não lançadas ou legado: **${emptyPublicTables.join(', ')}**` : '- Nenhuma tabela vazia detectada.'}
${lowCountTables.length > 0 ? `- Tabelas com baixa volumetria (teste/dev?): **${lowCountTables.join(', ')}**` : ''}

---

## 3. Colunas por Tabela (Schema Public)

${publicTables.map(t => {
  const cols = publicColumns.filter(c => c.table_name === t.table_name)
  return `### ${t.table_name}\n\n| Coluna | Tipo | Nullable | Default | Identity |\n|--------|------|----------|---------|----------|\n${cols.map(c => `| ${c.column_name} | ${c.data_type}${c.character_maximum_length ? `(${c.character_maximum_length})` : ''} | ${c.is_nullable} | ${c.column_default ? '✓' : ''} | ${c.is_identity} |`).join('\n')}\n`
}).join('\n---\n\n')}

---

## 4. Índices (Schema Public)

| Tabela | Índice | Definição |
|--------|--------|-----------|
${publicIndexes.map(i => `| ${i.tablename} | ${i.indexname} | \`${i.indexdef.replace(/\\s+/g, ' ')}\` |`).join('\n')}

---

## 5. Políticas RLS (Schema Public)

| Tabela | Política | Permissive | Roles | Comando | Qual | With Check |
|--------|----------|------------|-------|---------|------|------------|
${publicPolicies.map(p => `| ${p.tablename} | ${p.policyname} | ${p.permissive} | ${Array.isArray(p.roles) ? p.roles.join(', ') : p.roles} | ${p.cmd} | ${p.qual ? '✓' : ''} | ${p.with_check ? '✓' : ''} |`).join('\n')}

---

## 6. Constraints (Schema Public)

| Tabela | Constraint | Tipo |
|--------|------------|------|
${publicConstraints.map(c => `| ${c.table_name} | ${c.conname} | ${c.contype} |`).join('\n')}

**Resumo por tipo:**
${Object.entries(constraintTypes).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

---

## 7. Extensões Instaladas

${extensionsList}

---

## 8. Funções

${functionsList}

---

## 9. Triggers

${triggersList}

---

## 10. Storage Buckets

${bucketsList}

---

## 11. Recomendações de Limpeza e Otimização

### 11.1 Tabelas Potencialmente Inutilizadas
${emptyPublicTables.length > 0 ? emptyPublicTables.map(t => `- **${t}**: 0 registros. Verificar se é legado ou funcionalidade não lançada.`).join('\n') : '- Nenhuma tabela vazia identificada.'}

### 11.2 Revisão de RLS
${tablesWithoutRLS.length > 0 ? tablesWithoutRLS.map(t => `- **${t}**: sem políticas RLS. Verificar se a tabela deve ser protegida.`).join('\n') : '- Todas as tabelas públicas possuem políticas RLS.'}

### 11.3 Índices
${tablesWithoutIndexes.length > 0 ? tablesWithoutIndexes.map(t => `- **${t}**: sem índices explícitos. Considerar adicionar índices para melhorar performance de queries.`).join('\n') : '- Todas as tabelas possuem índices.'}

### 11.4 Campos Suspeitos
${suspiciousColumns.length > 0 ? suspiciousColumns.map(c => `- **${c.table_name}.${c.column_name}**: naming sugere legado/deprecado.`).join('\n') : '- Nenhum campo com naming suspeito.'}

### 11.5 Outras Considerações
- Revisar tabelas do schema \`auth\` e \`storage\` apenas se houver necessidade de auditoria de segurança específica.
- Verificar se buckets do Storage estão com políticas de acesso adequadas.
- Considerar arquivar dados antigos de \`analytics_events\` (438 registros e crescendo).

---

*Relatório gerado automaticamente a partir da auditoria do banco de dados.*
`

const outPath = path.join(__dirname, '..', 'AUDITORIA_BANCO_DE_DADOS_SUPABASE.md')
fs.writeFileSync(outPath, md)
console.log(`Relatório gerado: ${outPath}`)
