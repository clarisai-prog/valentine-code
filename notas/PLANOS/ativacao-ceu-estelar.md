# Plano — Ativação do Céu Estelar (add-on Mapa das Estrelas)

> Objetivo: ativar o add-on **Céu Estelar** (`addon_ceu_estelar`) ponta a ponta — gerar, renderizar na experiência, e dar um **campo no dashboard** pro criador ver/gerar/ajustar — com gate no add-on e a cidade correta. Hoje é **vendido sem entregar nada**.
> Data: 2026-05-30 · Branch base: `main` · Origem: auditoria pós-F5 (padrão grava≠lê)

---

## Diagnóstico (estado atual)

O gerador `/api/mapa-estrelas` (GET `?presenteId=`) é **completo**: lê `marco_zero_data` (data do céu), `metadados_casal.cidade_encontro` (geocode Nominatim → lat/lon, fallback São Paulo) e `signo_destinatario` (constelação IAU); chama a AstronomyAPI (star-chart estilo `navy` + moon-phase), persiste os 2 PNGs no Supabase Storage e cacheia em `mapa_estrelas_url` = `{ stars, moon }` (JSON). Retorna `{ starUrl, moonUrl }`. Rate-limited (20/h por IP, 5/min por presente).

**4 gaps que mantêm a feature morta:**
1. **Nunca é gerado** — nenhum caller chama `/api/mapa-estrelas` (nem tela, nem hook, nem server). `mapa_estrelas_url` fica `null`.
2. **Nunca é renderizado** — nenhuma tela em `app/p/[slug]` lê o mapa; `normalize` hardcoda `extras.mapaEstrelas.ativo = false` e `data: null` (e o `ctx` nem carrega as URLs).
3. **Cidade errada** — o gerador lê `metadados_casal.cidade_encontro` (jsonb), mas o wizard grava cidade na **coluna flat** → sempre cai no fallback São Paulo.
4. **Gerador não checa o add-on** — qualquer um com o `presenteId` dispara geração (custo AstronomyAPI de quem não pagou).

Extra: depende das env `ASTRONOMY_APP_ID` / `ASTRONOMY_APP_SECRET` (sem elas, 500). `maxDuration = 30s`.

---

## Princípio

`addon_ceu_estelar` é o **gate** (igual `addon_momento_final` virou da proposta). A imagem é gerada **uma vez** e cacheada em `mapa_estrelas_url`; o `ctx` carrega as URLs; uma tela nova renderiza; o dashboard dá o **campo** pro criador gerar/ver/ajustar.

```
[wizard: compra add-on] → [dashboard: "Gerar meu céu" OU auto no 1º unlock]
        → /api/mapa-estrelas (gate addon) → Storage + mapa_estrelas_url
        → normalize (gate addon + parse URLs) → ctx.extras.mapaEstrelas{ativo,data,starUrl,moonUrl}
        → TelaCeuEstelar (experiência) + preview no dashboard
```

---

## Faseamento

### F1 — Contrato de dados (normalize + ctx) · risco baixo
- `PresenteContext.extras.mapaEstrelas`: estender de `{ ativo, data }` → `{ ativo, data, starUrl, moonUrl }`.
- `normalize`:
  - selecionar `addon_ceu_estelar` no loader (`loadPresenteData`), no unlock (`route.ts` + `safePresente` + interface) e no `unlockSchema` (igual fizemos com `addon_momento_final`).
  - `extras.mapaEstrelas.ativo = addon_ceu_estelar === true && !!starUrl` (gate).
  - parsear `mapa_estrelas_url` (JSON `{stars,moon}`; tolerar formato antigo = URL direta) → `starUrl`/`moonUrl`.
  - `data = marco_zero_data` (a data que o céu representa).
  - atualizar o `track('extras.mapaEstrelas')` (hoje "backend pronto, front ausente") pro novo gate/status.

### F2 — Geração confiável + gate + cidade · risco médio (custo/externo)
- **Gate no gerador**: `/api/mapa-estrelas` passa a exigir `addon_ceu_estelar = true` (senão 403). Evita custo AstronomyAPI de quem não comprou.
- **Cidade**: o gerador lê a cidade de onde o wizard grava — ler `metadados_casal.cidade_encontro` **com fallback** pra coluna flat `cidade_encontro` (mesmo padrão do normalize). Selecionar a flat na query do gerador.
- **Quando gerar** (decisão — ver abaixo): recomendação = **dashboard sob demanda** (botão) **+ fallback no 1º unlock** (se `addon` ativo e `mapa_estrelas_url` null, o server dispara a geração antes de montar o ctx). Cache evita regeração.
- Confirmar env `ASTRONOMY_APP_ID/SECRET` na Vercel.

### F3 — Tela na experiência · risco baixo
- Nova `TelaCeuEstelar` em `app/p/[slug]/_components/templates/` — renderiza `starUrl` + `moonUrl` + a data e a cidade, com copy emocional ("O céu da noite em que vocês se conheceram"). Gated por `ctx.extras.mapaEstrelas.ativo`.
- Plugar no `templateRouter`/`MvpExperience` (posição: antes da `TelaFim`).
- Estado de loading/erro se a URL ainda não existe (geração assíncrona).

### F4 — Campo no dashboard (o pedido) · risco baixo
- No `PresenteAtelierCard` (ou painel dedicado), quando `addon_ceu_estelar` ativo: seção **"Céu Estelar"** com:
  - **preview** das imagens (se já geradas);
  - botão **"Gerar / Atualizar meu céu"** → chama `/api/mapa-estrelas` → atualiza preview;
  - (opcional) editar **data** e **cidade** usadas e regerar (reaproveita o PATCH/`revisar`).
- Expor `mapa_estrelas_url` no `/api/dashboard` + `usePresentes` (hoje só expõe `addon_ceu_estelar`).
- Estado "ainda não gerado" quando comprou mas não gerou.

### F5 — Ops / backfill · risco baixo
- Sem migration de schema (`mapa_estrelas_url` já existe).
- Opcional: gerar em lote pros presentes que já compraram o add-on e não têm imagem.

---

## Decisões abertas (confirmar antes de implementar)
1. **Quando gerar**: (a) só dashboard sob demanda · (b) auto no 1º unlock · (c) **ambos** [recomendado] · (d) pós-pagamento (cron/webhook).
2. **Editar data/cidade no dashboard**: sim (regerar) ou usar fixo o `marco_zero`/cidade do wizard.
3. **Posição da `TelaCeuEstelar`** na sequência da experiência.

## Riscos transversais
- **Custo/limite AstronomyAPI** + latência (30s) → gate no add-on é essencial; cache obrigatório.
- **Nominatim** (geocode) tem política de uso / rate limit — já manda User-Agent; ok pra volume baixo.
- **Rota pública** (presenteId, sem auth) — manter rate limit + adicionar o gate do add-on.
- **Cidade flat↔jsonb** — já mapeado; aplicar fallback.
- **RSC serialization** — URLs são strings, ok.

## Validação por fase
- `tsc` + `lint` + `test:unit` + `build` nos arquivos tocados.
- F1: teste de `normalize` (gate addon_ceu_estelar + parse de `mapa_estrelas_url`).
- F2: testar geração real com as env keys (1 presente).
- F3/F4: conferência visual da tela e do painel.

## Não entra
- Outros estilos de mapa, animação 3D do céu, multi-cidade. Escopo = ativar o que já existe + campo no dashboard.
