const { Client } = require('pg')
const fs = require('fs')
const path = require('path')

const DB_PASSWORD = process.env.PGPASSWORD
if (!DB_PASSWORD) {
  console.error('Defina a senha: PGPASSWORD="sua-senha" node scripts/auditoria-banco.js')
  process.exit(1)
}

const client = new Client({
  host: 'db.dibjfokbnhocuiampwug.supabase.co',
  port: 6543,
  database: 'postgres',
  user: 'postgres',
  password: DB_PASSWORD,
  ssl: { rejectUnauthorized: false },
})

async function run() {
  await client.connect()
  console.log('Conectado. Iniciando auditoria...\n')

  const resultado = {
    tabelas: [],
    colunas: [],
    indices: [],
    rls: [],
    politicas: [],
    constraints: [],
    extensoes: [],
    funcoes: [],
    triggers: [],
    storageBuckets: [],
  }

  // 1. Tabelas
  const tabelasRes = await client.query(`
    SELECT
      table_schema,
      table_name,
      table_type
    FROM information_schema.tables
    WHERE table_schema NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
      AND table_schema NOT LIKE 'pg_%'
    ORDER BY table_schema, table_name
  `)
  resultado.tabelas = tabelasRes.rows

  for (const t of resultado.tabelas) {
    if (t.table_type === 'BASE TABLE') {
      try {
        const countRes = await client.query(`SELECT COUNT(*)::int as n FROM "${t.table_schema}"."${t.table_name}"`)
        t.row_count = countRes.rows[0].n
      } catch {
        t.row_count = null
      }
    }
  }

  // 2. Colunas
  const colunasRes = await client.query(`
    SELECT
      table_schema,
      table_name,
      column_name,
      data_type,
      is_nullable,
      column_default,
      is_identity,
      character_maximum_length
    FROM information_schema.columns
    WHERE table_schema NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
    ORDER BY table_name, ordinal_position
  `)
  resultado.colunas = colunasRes.rows

  // 3. Indices
  const indicesRes = await client.query(`
    SELECT
      schemaname,
      tablename,
      indexname,
      indexdef
    FROM pg_indexes
    WHERE schemaname NOT IN ('pg_catalog', 'pg_toast')
    ORDER BY tablename, indexname
  `)
  resultado.indices = indicesRes.rows

  // 4. RLS
  const rlsRes = await client.query(`
    SELECT
      schemaname,
      tablename,
      rowsecurity as rls_enabled
    FROM pg_tables
    WHERE schemaname NOT IN ('pg_catalog', 'pg_toast')
    ORDER BY tablename
  `)
  resultado.rls = rlsRes.rows

  // 5. Politicas RLS
  const politicasRes = await client.query(`
    SELECT
      schemaname,
      tablename,
      policyname,
      permissive,
      roles,
      cmd,
      qual,
      with_check
    FROM pg_policies
    WHERE schemaname NOT IN ('pg_catalog', 'pg_toast')
    ORDER BY tablename, policyname
  `)
  resultado.politicas = politicasRes.rows

  // 6. Constraints
  const constraintsRes = await client.query(`
    SELECT
      conname,
      conrelid::regclass AS table_name,
      contype,
      confdeltype AS on_delete
    FROM pg_constraint
    WHERE connamespace NOT IN ('pg_catalog'::regnamespace, 'pg_toast'::regnamespace)
    ORDER BY conrelid::regclass::text, conname
  `)
  resultado.constraints = constraintsRes.rows

  // 7. Extensoes
  const extensoesRes = await client.query(`
    SELECT
      extname,
      extversion,
      extnamespace::regnamespace as schema_name
    FROM pg_extension
    ORDER BY extname
  `)
  resultado.extensoes = extensoesRes.rows

  // 8. Functions
  const funcoesRes = await client.query(`
    SELECT
      routine_name,
      routine_type,
      data_type,
      routine_definition
    FROM information_schema.routines
    WHERE routine_schema = 'public'
    ORDER BY routine_name
  `)
  resultado.funcoes = funcoesRes.rows

  // 9. Triggers
  const triggersRes = await client.query(`
    SELECT
      trigger_name,
      event_object_table as table_name,
      event_manipulation,
      action_statement
    FROM information_schema.triggers
    WHERE event_object_schema = 'public'
    ORDER BY event_object_table, trigger_name
  `)
  resultado.triggers = triggersRes.rows

  // 10. Storage buckets
  try {
    const bucketsRes = await client.query(`
      SELECT
        name,
        public,
        created_at,
        updated_at
      FROM storage.buckets
    `)
    resultado.storageBuckets = bucketsRes.rows
  } catch {
    resultado.storageBuckets = []
  }

  await client.end()

  const outPath = path.join(__dirname, '..', 'AUDITORIA_BANCO_RAW.json')
  fs.writeFileSync(outPath, JSON.stringify(resultado, null, 2))
  console.log(`Dados brutos salvos em: ${outPath}`)
  console.log(`Tabelas: ${resultado.tabelas.length}`)
  console.log(`Colunas: ${resultado.colunas.length}`)
  console.log(`Indices: ${resultado.indices.length}`)
  console.log(`Politicas RLS: ${resultado.politicas.length}`)
  console.log(`Constraints: ${resultado.constraints.length}`)
  console.log(`Extensoes: ${resultado.extensoes.length}`)
  console.log(`Functions: ${resultado.funcoes.length}`)
  console.log(`Triggers: ${resultado.triggers.length}`)
  console.log(`Buckets: ${resultado.storageBuckets.length}`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
