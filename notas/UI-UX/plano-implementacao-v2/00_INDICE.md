# PLANO DE IMPLEMENTAÇÃO v2 — Ori SaaS
## Versão: 1.0 | Data: 2026-05-24
## Baseado em: AUDITORIA_COERENCIA_ORI_2026-05-24.md + MODELO_AUDITORIA_LOG.md

---

## Fluxo de execução por fase

```
Implementar todos os itens da fase
         ↓
tsc --noEmit (zero erros TypeScript)
         ↓
next build (zero erros de build)
         ↓
Auditoria com PROMPT_Analise_Arquitetural_Ori.md (seções relevantes)
         ↓
Corrigir o que a auditoria apontar
         ↓
Marcar fase como ✅ CONCLUÍDA
         ↓
Próxima fase
```

---

## Fases

| Arquivo | Fase | Estimativa | Prioridade |
|---------|------|-----------|------------|
| [URGENTE.md](./URGENTE.md) | Bugs ativos em produção | 1–2h | 🔴 Hoje |
| [FASE-1_fundacao-v2.md](./FASE-1_fundacao-v2.md) | Fundação v2 | 7–10 dias | 🔴 Alta |
| [FASE-2_wizard-v2.md](./FASE-2_wizard-v2.md) | Wizard v2 (8 steps) | 10–14 dias | 🟠 Alta |
| [FASE-3_templates.md](./FASE-3_templates.md) | Templates e experiência | 5–7 dias | 🟠 Alta |
| [FASE-4_refinamentos.md](./FASE-4_refinamentos.md) | Refinamentos e qualidade | 3–5 dias | 🟡 Média |
| [FASE-5_dashboard-onda-b.md](./FASE-5_dashboard-onda-b.md) | Dashboard Onda B | 3–5 dias | 🟡 Média |

---

## Regras do processo

1. **Nunca pular a auditoria** entre fases — erros propagam
2. **Nunca fazer deploy** com `tsc --noEmit` falhando
3. **Cada item do checklist** tem um veredicto: ✅ feito / ❌ bloqueado / ⏭️ adiado
4. **Registrar decisões** no AUDITORIA_LOG quando algo mudar em relação ao plano
5. **Skill e Plano são lei** — qualquer desvio deve ser documentado antes de implementar

---

## Seções do PROMPT de auditoria por fase

| Fase | Seções a auditar |
|------|-----------------|
| URGENTE | F (PagBank preços), E (Storage upload) |
| Fase 1 | B (Banco), D (API), E (Storage), F (PagBank), H (UX auth) |
| Fase 2 | A (Estrutura), C (Wizard), D (API rotas IA) |
| Fase 3 | G (Templates), I (Polimento) |
| Fase 4 | H (UX animações), I (Polimento completo) |
| Fase 5 | D (Dashboard routes), H (Dashboard UX) |
