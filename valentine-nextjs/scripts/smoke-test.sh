#!/usr/bin/env bash
# Smoke tests pós-deploy. Usa apenas curl — sem dependências extras.
# Uso: SMOKE_TEST_URL=https://seu-app.vercel.app bash scripts/smoke-test.sh
set -euo pipefail

BASE_URL="${SMOKE_TEST_URL:-http://localhost:3000}"
FAIL=0
PASS=0

GREEN='\033[0;32m'
RED='\033[0;31m'
RESET='\033[0m'

ok()   { echo -e "  ${GREEN}✓${RESET} $1"; PASS=$((PASS+1)); }
fail() { echo -e "  ${RED}✗${RESET} $1"; FAIL=$((FAIL+1)); }

check_status() {
  local desc="$1" url="$2" expected="$3"
  local actual
  actual=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "$url")
  if [[ "$actual" == "$expected" ]]; then
    ok "$desc (HTTP $actual)"
  else
    fail "$desc — esperado $expected, recebeu $actual — $url"
  fi
}

check_header() {
  local desc="$1" url="$2" header="$3"
  local value
  value=$(curl -s -I --max-time 10 "$url" | grep -i "^${header}:" | head -1)
  if [[ -n "$value" ]]; then
    ok "Header $header presente"
  else
    fail "$desc — header '$header' ausente em $url"
  fi
}

check_json_field() {
  local desc="$1" url="$2" field="$3" expected_value="$4"
  local actual
  actual=$(curl -s --max-time 10 "$url" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d$(python3 -c "import sys; path='$field'; print(''.join([\"['\" + p + \"']\" for p in path.split('.')]))"))" 2>/dev/null || echo "__ERROR__")
  if [[ "$actual" == "$expected_value" ]]; then
    ok "$desc ($field=$actual)"
  else
    fail "$desc — esperado '$expected_value', recebeu '$actual'"
  fi
}

echo ""
echo "═══════════════════════════════════════"
echo "  Smoke Tests — $BASE_URL"
echo "═══════════════════════════════════════"

echo ""
echo "▸ Rotas públicas"
check_status "Home page"           "$BASE_URL/"                   "200"
check_status "Página de criação"   "$BASE_URL/create"             "200"
check_status "Página de login"     "$BASE_URL/auth/login"         "200"
check_status "Página de registro"  "$BASE_URL/auth/register"      "200"

echo ""
echo "▸ Endpoint de saúde"
check_status "GET /api/health"     "$BASE_URL/api/health"         "200"

# Health detalhado
HEALTH_JSON=$(curl -s --max-time 10 "$BASE_URL/api/health" 2>/dev/null || echo "{}")
DB_STATUS=$(echo "$HEALTH_JSON" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('checks',{}).get('db',{}).get('status','__ERROR__'))" 2>/dev/null || echo "__ERROR__")
if [[ "$DB_STATUS" == "ok" ]]; then
  ok "DB conectado e respondendo"
else
  fail "DB com problema — status: $DB_STATUS"
fi

echo ""
echo "▸ Endpoints protegidos"
check_status "GET /api/projects (sem auth)"  "$BASE_URL/api/projects"   "401"
check_status "GET /api/dashboard (sem auth)" "$BASE_URL/api/dashboard"  "401"

# /api/auth/me deve retornar 200 com authenticated:false
ME_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "$BASE_URL/api/auth/me")
ME_BODY=$(curl -s --max-time 10 "$BASE_URL/api/auth/me" 2>/dev/null || echo "{}")
ME_AUTH=$(echo "$ME_BODY" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('authenticated','__ERROR__'))" 2>/dev/null || echo "__ERROR__")
if [[ "$ME_STATUS" == "200" && "$ME_AUTH" == "False" ]]; then
  ok "GET /api/auth/me retorna authenticated=false (HTTP 200)"
else
  fail "GET /api/auth/me — HTTP=$ME_STATUS authenticated=$ME_AUTH"
fi

echo ""
echo "▸ Headers de segurança"
check_header "X-Frame-Options"          "$BASE_URL/" "x-frame-options"
check_header "X-Content-Type-Options"   "$BASE_URL/" "x-content-type-options"
check_header "Content-Security-Policy"  "$BASE_URL/" "content-security-policy"
check_header "Referrer-Policy"          "$BASE_URL/" "referrer-policy"

echo ""
echo "═══════════════════════════════════════"
if [[ $FAIL -eq 0 ]]; then
  echo -e "  ${GREEN}✅ Todos os smoke tests passaram ($PASS/$((PASS+FAIL)))${RESET}"
  echo "═══════════════════════════════════════"
  exit 0
else
  echo -e "  ${RED}❌ $FAIL teste(s) falharam — $PASS passaram${RESET}"
  echo "═══════════════════════════════════════"
  exit 1
fi
