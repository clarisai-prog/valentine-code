# URGENTE — Bugs Ativos em Produção
## Executar ANTES de qualquer outro deploy
## Estimativa: 1–2 horas | Auditoria: Seções E + F

---

## Por que é urgente

- **Bug 1 — Preços:** cada venda do plano básico gera prejuízo de R$32 (cobrando R$47, deveria ser R$79)
- **Bug 2 — Upload:** fotos corrompidas para 15 bytes (supabase/storage Issue #86) — usuários pagantes não conseguem salvar fotos

---

## CHECKLIST DE IMPLEMENTAÇÃO

### 🔴 BUG-01 — Corrigir preços em `lib/presenteConfig.ts`

- [ ] Abrir `valentine-nextjs/lib/presenteConfig.ts`
- [ ] Corrigir valores dos planos:
  - Plano 1 (Básico): `47` → `79` (R$79)
  - Plano 2 (Completo): `79` → `109` (R$109)
  - Plano 3 (Premium): manter `97` ou confirmar valor correto
- [ ] Adicionar export `ADDON_PRECOS`:
  ```typescript
  export const ADDON_PRECOS: Record<string, number> = {
    jornada: 19,
    ceu_estelar: 19,
    momento_final: 19,
  }
  ```
- [ ] Adicionar export `PLANO_LIMITE_FOTOS`:
  ```typescript
  export const PLANO_LIMITE_FOTOS: Record<number, number> = {
    1: 8,
    2: 15,
    3: 30,
  }
  ```
- [ ] Adicionar export `PLANO_LIMITE_PLAYLIST`:
  ```typescript
  export const PLANO_LIMITE_PLAYLIST: Record<number, number> = {
    1: 5,
    2: 15,
    3: 30,
  }
  ```
- [ ] Adicionar export `PLANO_NOMES`:
  ```typescript
  export const PLANO_NOMES: Record<number, string> = {
    1: 'Básico',
    2: 'Completo',
    3: 'Premium',
  }
  ```
- [ ] Adicionar export `PLANO_PERMANENTE`:
  ```typescript
  export const PLANO_PERMANENTE: Record<number, boolean> = {
    1: false,
    2: true,
    3: true,
  }
  ```
- [ ] Adicionar export `PLANO_INCLUI_ADDONS`:
  ```typescript
  export const PLANO_INCLUI_ADDONS: Record<number, string[]> = {
    1: [],
    2: ['jornada'],
    3: ['jornada', 'ceu_estelar', 'momento_final'],
  }
  ```
- [ ] Atualizar todos os imports de `PLANO_PRECOS` no codebase para usar os novos exports

---

### 🔴 BUG-02 — Fix upload client-side (supabase/storage Issue #86)

- [ ] Criar `valentine-nextjs/lib/imageUtils.ts`:
  ```typescript
  // compressImage() com canvas → WebP
  // validarArquivo() com 5MB check e tipos aceitos
  ```
- [ ] Criar `valentine-nextjs/hooks/useUploadFoto.ts`:
  ```typescript
  // upload direto do browser via supabase client
  // chama compressImage antes
  // POST /api/presentes/[id]/fotos/registrar só para metadata
  ```
- [ ] Criar `valentine-nextjs/app/api/presentes/[id]/fotos/registrar/route.ts`:
  ```typescript
  // só registra path + size no banco
  // não faz upload
  ```
- [ ] Atualizar `app/api/presentes/[id]/fotos/route.ts`:
  - Remover lógica de upload binário
  - Manter apenas validação de limite de fotos por plano
  - Usar `PLANO_LIMITE_FOTOS` do `presenteConfig.ts`
- [ ] Atualizar `MAX_SIZE`: `10MB` → `5MB`
- [ ] Atualizar limites por plano: `5/12` → `8/15` (usando `PLANO_LIMITE_FOTOS`)
- [ ] Substituir uso da rota antiga nos componentes de galeria pelo hook `useUploadFoto`

---

## CHECKLIST DE VERIFICAÇÃO (rodar após implementar)

### TypeScript + Build
- [ ] `cd valentine-nextjs && npx tsc --noEmit` — zero erros
- [ ] `npx next build` — zero erros

### Auditoria — Seção F (PagBank / Preços)
- [ ] `lib/presenteConfig.ts` tem os 6 exports obrigatórios
- [ ] `unit_amount` ainda em centavos após a mudança
- [ ] Checkout usa novos preços (`PLANO_PRECOS[planoTipo] * 100`)

### Auditoria — Seção E (Storage / Upload)
- [ ] Upload não passa mais por API Route
- [ ] `MAX_SIZE = 5MB` no frontend
- [ ] `compressImage()` existe em `lib/imageUtils.ts`
- [ ] `validarArquivo()` existe em `lib/imageUtils.ts`
- [ ] Hook `useUploadFoto` existe em `hooks/useUploadFoto.ts`
- [ ] Rota `/fotos/registrar` existe e só registra metadata

### Teste manual
- [ ] Simular upload de imagem de 3MB — deve comprimir e salvar sem corrupção
- [ ] Verificar que arquivo salvo tem tamanho real (não 15 bytes)
- [ ] Verificar que preço exibido no checkout é R$79 (básico) / R$109 (completo)

---

## Status

| Item | Status | Data | Observação |
|------|--------|------|------------|
| BUG-01 Preços | ✅ Concluído | 2026-05-24 | R$79/R$109/R$97 + 6 exports |
| BUG-02 Upload | ✅ Concluído | 2026-05-24 | client-side + imageUtils + registrar |
| tsc sem erros | ✅ Concluído | 2026-05-24 | zero erros |
| next build ok | ✅ Concluído | 2026-05-24 | build passou |
| Auditoria E+F | ✅ Concluído | 2026-05-24 | todos os itens verificados |

---

*Fase URGENTE concluída quando todos os itens estiverem ✅*
