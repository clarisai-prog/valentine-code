const fs = require('fs')
const path = require('path')
const { Client } = require('pg')

const client = new Client({
  host: 'db.dibjfokbnhocuiampwug.supabase.co',
  port: 6543,
  database: 'postgres',
  user: 'postgres',
  password: 'olxwglyiFRxrRpWz',
  ssl: { rejectUnauthorized: false },
})

async function run() {
  await client.connect()
  console.log('Conectado ao Postgres.')

  const files = [
    path.join(__dirname, '..', 'supabase', 'migrations', '012_cupons.sql'),
    path.join(__dirname, '..', 'supabase', 'migrations', '013_pagamentos_cupom.sql'),
  ]

  for (const file of files) {
    const sql = fs.readFileSync(file, 'utf-8')
    console.log(`=== Executando ${path.basename(file)} ===`)
    try {
      await client.query(sql)
      console.log(`=== OK: ${path.basename(file)} ===\n`)
    } catch (err) {
      console.error(`=== ERRO em ${path.basename(file)} ===`)
      console.error(err.message)
      await client.end()
      process.exit(1)
    }
  }

  await client.end()
  console.log('Todas as migrations foram aplicadas.')
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
