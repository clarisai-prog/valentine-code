# Auditoria — Plano de Melhorias do Dashboard do Cliente

> Audita `notas/PLANOS/plano-melhorias-dashboard-cliente.md` (2026-06-03).
> Veredito: **plano sólido e fundamentado em código**, com pontos a confirmar na fase de verificação antes de codar.

## Pontos fortes
- Cada item ancorado em arquivo/linha reais (não chutado).
- Separa **verificação** de **implementação** — evita codar em cima de suposição.
- Respeita as convenções do incidente de schema (branch+PR+preview; migration só pós-deploy).
- Priorização por impacto×esforço coerente (bugs visíveis primeiro).

## Riscos / suposições a confirmar
1. ~~**P5 é a maior incógnita.**~~ **RESOLVIDO (verificação por código, 2026-06-03).** A hipótese de
   cache (Full Route Cache / `force-dynamic`) estava **ERRADA**. Provado: o conteúdo editável vem de
   `POST /api/presente/unlock` (uncached), não da página estática. A causa real é **grava≠lê na carta
   de abertura** — PATCH grava `carta_texto`/`carta_assinatura` (v1), `normalize.ts` lê
   `carta_abertura_*` (v2) → **já corrigido em `deploy/schema-fonte-unica`** (diff confirmado).
   Linha do tempo/conquistas escrevem=leem a mesma tabela (OK). O `revalidateTag(cacheTags.project)`
   é **no-op** (nenhuma leitura usa a tag) — débito, não o bug. **Lição: a cautela da auditoria
   ("não escolher estratégia antes de reproduzir") evitou implementar `force-dynamic` que NÃO
   resolveria nada.** Único trabalho novo do P5: **bloquear edição antes de pagar**.
2. **P3 depende de infra (env + bucket)** que não dá pra confirmar só lendo código. Precisa de
   acesso ao painel Vercel (envs) e Supabase (bucket público + policies). Pode não ser bug de código.
3. **P2b muda regra de negócio de criação** — risco de bloquear usuários legítimos. Precisa definir:
   o que conta como "projeto" (rascunho conta?), e o comportamento na borda (limite=0, usuário sem perfil).
4. **P6 upgrade pós-pago toca pagamento** — maior risco do conjunto. Tratar como projeto separado,
   não misturar com a troca simples (não-pago). Cálculo de diferença + idempotência do webhook.
5. **Working tree divergente:** o `/p/[slug]` está sendo reestruturado em `refactor/wizard-criar`.
   Implementar P5/P1 (que tocam a experiência) **pode conflitar** com esse refactor — alinhar a ordem
   de merge ou rebasear antes.

## Lacunas do plano
- Falta **estimativa de testes** por item (quais unit/e2e adicionar). Sugerir: P2b e P6 exigem testes
  de regra de negócio; P5 exige teste de revalidação/gate de edição.
- Falta menção a **acessibilidade/mobile** no picker de ícones (P4) e na galeria (P1).
- P3: faltou prever **limpeza da URL ruim cacheada** (immutable) como passo explícito de remediação.

## Recomendação
Aprovar o plano **com a ordem sugerida**, tratando cada fase de "Verificação" como **gate**:
não abrir PR de implementação de um item antes de fechar a verificação dele. Começar por **P5**
(reproduzir + decidir estratégia) e **P3** (checar env/bucket) — os dois bugs já visíveis.
