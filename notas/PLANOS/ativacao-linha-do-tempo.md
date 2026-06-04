# Plano — Ativação da Linha do Tempo (IA gera rascunho → editável no dashboard → tela)

> Objetivo: ativar a Linha do Tempo ponta a ponta. Hoje está **morta nas 2 pontas** (sem input no fluxo, sem tela). A IA gera um **rascunho inicial** (preview), o criador **edita no dashboard** com os dados reais, e a experiência **renderiza**.
> Data: 2026-05-30 · Branch base: `main` · Origem: auditoria "verifique a linha do tempo"

---

## Requisitos (da usuária)
- A linha do tempo tem **mín 4 e máx 12 eventos** (12 ≈ **1 ano**, ~1 evento por mês).
- A **geração por IA é o "primeiro input"** — um rascunho pra o usuário ver **como vai ficar** (preview).
- O rascunho é **editável no dashboard** com os **dados reais** do usuário (corrigir título/data, adicionar/remover, dentro de 4–12).

## Diagnóstico (estado atual)
Backend completo, mas desconectado: tabela `linha_tempo`, rota manual `etapa-1-5/linha-do-tempo` (substitui tudo, `MarcoSchema` = `data_marco`/`titulo_evento`/`icone`/`ordem`), rota IA `gerar-linha-do-tempo` (insere a partir de `textos_abertos.como_conheceram`/`momento_marcante`), e `normalize` lê certo → `ctx.linhaTempo {titulo,data,icone}`.
- 🔴 **Sem input**: nenhum caller chama as 2 rotas; não há UI no wizard. Tabela fica vazia.
- 🔴 **IA sem insumo**: lê `como_conheceram` do **jsonb**, mas o wizard grava na **flat** → IA receberia vazio.
- 🔴 **Sem tela**: nenhuma tela renderiza `ctx.linhaTempo`.
- Não é add-on pago (`addon_jornada` é a "Jornada Jogável" — outra coisa). Linha do tempo é **incluída**.

## Fluxo proposto
```
[dashboard: "Gerar rascunho com IA"] → gerar-linha-do-tempo (4–12 eventos, do histórico)
        → linha_tempo (DB) → editor no dashboard (CRUD 4–12, dados reais)
        → etapa-1-5/linha-do-tempo (salva) → normalize → ctx.linhaTempo
        → TelaLinhaTempo (experiência)
```

## Faseamento

### F1 — Geração por IA (rascunho) + insumo correto · risco médio (IA/externo)
- **Disparo**: botão no dashboard "Gerar rascunho com IA" (sob demanda, igual Céu Estelar). [decisão: ver abaixo]
- **Insumo**: `gerar-linha-do-tempo` passa a ler `como_conheceram` do jsonb **com fallback pra coluna flat** (onde o wizard grava) + `marco_zero_data` + datas. Sem isso a IA fica sem texto.
- **4–12**: o prompt/clamp garante **entre 4 e 12** eventos (12 ≈ 1 ano, ~1/mês); se o histórico for curto, ainda assim entrega ≥4 (datas plausíveis a partir do marco zero).
- Confirmar env da IA (provider) configurada (a rota usa IA — checar como o resto do app).

### F2 — Editor no dashboard (CRUD, dados reais) · risco médio (peça maior)
- Seção/drawer "Linha do Tempo" no `PresenteAtelierCard` (ou drawer dedicado): lista os eventos (preview), permite **editar título/data/ícone**, **adicionar/remover** e **reordenar**, com guarda **4–12**.
- Salva via `etapa-1-5/linha-do-tempo` (substitui tudo) — finalmente dá caller à rota. Ajustar o schema da rota pra exigir **min 4 / max 12** (hoje é `.max(10)`).
- Expor os eventos no dashboard (API `/api/dashboard` + `usePresentes`) OU carregar sob demanda ao abrir o editor (mais simples — um GET dedicado/`projetos/[id]`).

### F3 — Tela na experiência · risco baixo
- Nova `TelaLinhaTempo` (timeline vertical com título + data + ícone por evento), gated por `ctx.linhaTempo.length >= 4` (respeita o mínimo). Plugar no `MvpExperience` (ex.: entre Galeria e Contador).

### F4 — Contrato/validação · risco baixo
- `normalize`/`ctx.linhaTempo` já ok; garantir ícone/data presentes. Atualizar o `track` se necessário (mín 4).
- Teste: normalize com 4–12 eventos; editor respeitando limites.

---

## Decisões (TRAVADAS com a usuária)
1. **Geração**: **automática pós-história** (não-bloqueante; fallback: gera na 1ª abertura do dashboard se ainda vazio). O rascunho é o preview que o usuário edita.
2. **Eventos**: **mín 4** (piso estético do template) · **máx 12** (teto atual, **independente da duração do relacionamento**). O teto é um controle pra **futuramente liberar mais eventos por pagamento**.
3. **Editor**: completo (editar título/data/ícone + add/remover, dentro de 4–12).
4. **Conquistas**: **depois** (não nesta leva).

## Riscos
- **IA**: custo/latência/limite; clamp 4–12; tratar histórico curto.
- **IA sem insumo** (flat↔jsonb) — resolvido no F1.
- **etapa-1-5/linha-do-tempo substitui tudo** — o editor sempre manda a lista completa (não diffs).
- **maxDuration** da rota de IA (geração pode demorar) — não gerar de forma bloqueante na experiência.

## Validação por fase
`tsc` + `lint` + `test:unit` + `build`. F1: testar geração real (com env IA). F2/F3: conferência visual do editor e da tela.

## Não entra
- Foto por evento (`foto_url` existe mas fora de escopo), animações avançadas. Escopo = gerar(IA) → editar(dashboard) → renderizar, 4–12.
