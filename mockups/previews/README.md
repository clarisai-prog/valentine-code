# Previews de Identidade Visual — Fluxo de Aprovação

## Como funciona

1. A skill `/visual-identity-architect` gera uma pasta por universo aqui dentro
2. Cada pasta contém um `preview.html` interativo — abre direto no browser, sem servidor
3. Você revisa, aprova ou solicita ajustes
4. **Só após aprovação** a identidade é implementada no código

---

## Estrutura de cada preview

```
previews/
  [universo-id]/
    preview.html      — visualização interativa (abre no browser)
    tokens.json       — todos os tokens gerados (referência técnica)
    DESIGN.md         — documento de identidade para o universo
    VOICE.md          — tom de voz do Ori neste universo
    STATUS.md         — status atual: AGUARDANDO | AJUSTE | APROVADO
    FEEDBACK_LOG.md   — histórico de pedidos de ajuste (alimenta o aprendizado da skill)
```

---

## Status possíveis

| Status | Significado | Próximo passo |
|--------|-------------|--------------|
| `AGUARDANDO_APROVACAO` | Preview gerado, aguardando sua revisão | Aprovar ou pedir ajuste |
| `EM_AJUSTE` | Ajuste solicitado, skill regera o preview | Aguardar novo preview |
| `APROVADO` | Aprovado para implementação | Skill pode implementar no código |
| `IMPLEMENTADO` | Já foi para o código | Referência histórica |

---

## Como solicitar ajuste

Descreva o que mudar e a skill:
1. Registra o feedback em `FEEDBACK_LOG.md`
2. Extrai o padrão de aprendizado (o que evitar / o que preferir)
3. Salva no arquivo de aprendizados da skill (`references/learnings.md`)
4. Regenera o preview com os ajustes
5. Atualiza `STATUS.md` de volta para `AGUARDANDO_APROVACAO`

---

## Como aprovar

Diga "aprovado" ou "pode implementar". A skill então:
1. Atualiza `STATUS.md` para `APROVADO`
2. Gera o código final (TypeScript, CSS variables, diff para `universos.ts`)
3. Abre PR ou aplica as mudanças no repositório
