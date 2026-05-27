#!/bin/bash
# scripts/run-migrations.sh
# Executa migrations SQL no Supabase via psql.
# Uso: PGPASSWORD="sua-senha" ./scripts/run-migrations.sh

set -e

HOST="db.dibjfokbnhocuiampwug.supabase.co"
PORT="5432"
DB="postgres"
USER="postgres"

if [ -z "$PGPASSWORD" ]; then
  echo "Defina a senha: PGPASSWORD='sua-senha' $0"
  exit 1
fi

for file in supabase/migrations/012_cupons.sql supabase/migrations/013_pagamentos_cupom.sql; do
  echo "=== Executando $file ==="
  psql -h "$HOST" -p "$PORT" -d "$DB" -U "$USER" -f "$file"
  echo "=== OK: $file ==="
  echo
done

echo "Todas as migrations foram aplicadas."
