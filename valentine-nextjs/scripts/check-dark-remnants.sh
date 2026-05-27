#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

# Padrões de remanescentes de tema escuro que não deveriam existir no sistema claro
patterns=(
  '#0D0510'
  '#1A0D1A'
  '#0d0814'
  '#12080f'
  '#110810'
  '#22132A'
  '#2E1B38'
  '#0E0B1A'
  '#030F07'
  'backgroundColor.*#000'
  'background.*#000'
  'bg-black[^a-zA-Z]'
  'text-white[^a-zA-Z]'
  'border-white/'
)

found=0
for p in "${patterns[@]}"; do
  if grep -rI --include='*.tsx' --include='*.ts' --include='*.css' "$p" app/ components/ lib/ hooks/ 2>/dev/null; then
    found=1
  fi
done

if [ "$found" -eq 0 ]; then
  echo "✅ Nenhum remanescente de tema escuro encontrado."
  exit 0
else
  echo "❌ Remanescentes de tema escuro encontrados (veja acima)."
  exit 1
fi
