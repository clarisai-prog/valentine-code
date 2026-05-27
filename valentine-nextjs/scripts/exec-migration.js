const fs = require('fs')
const path = require('path')

const SUPABASE_URL = 'https://dibjfokbnhocuiampwug.supabase.co'
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpYmpmb2tibmhvY3VpYW1wd3VnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODgwNDk0MSwiZXhwIjoyMDk0MzgwOTQxfQ.val6E1WStcSapyWFXY52pLgOYxxkdTnHNuCjNprLbA8'

async function execSql(sql) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/sql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
      'apikey': SUPABASE_SERVICE_KEY,
    },
    body: JSON.stringify({ query: sql }),
  })
  const text = await res.text()
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${text}`)
  }
  return text
}

async function run() {
  const files = [
    path.join(__dirname, '..', 'supabase', 'migrations', '012_cupons.sql'),
    path.join(__dirname, '..', 'supabase', 'migrations', '013_pagamentos_cupom.sql'),
  ]

  for (const file of files) {
    const sql = fs.readFileSync(file, 'utf-8')
    console.log(`=== Executando ${path.basename(file)} ===`)
    try {
      await execSql(sql)
      console.log(`=== OK: ${path.basename(file)} ===\n`)
    } catch (err) {
      console.error(`=== ERRO em ${path.basename(file)} ===`)
      console.error(err.message)
      process.exit(1)
    }
  }
  console.log('Todas as migrations foram aplicadas.')
}

run()
