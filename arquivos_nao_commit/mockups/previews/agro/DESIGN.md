# DESIGN.md — Universo Agro & Sertanejo

**Versão:** 1.0  
**Status:** AGUARDANDO_APROVACAO  
**Gerado em:** 2026-05-24

---

## Identidade Central

| Campo | Valor |
|---|---|
| ID | `agro` |
| Nome | Agro & Sertanejo |
| Emoji mascote | 🌾 |
| Emoção primária | Pertencimento, raiz, calor humano |
| Referência cultural | Agro chic, música sertaneja premium, estética fazenda contemporânea |
| Não é | Rural genérico, kitsch caipira, verde "natureza" comum, neon |
| Tela de clímax | Tela11 (Proposta) — o "laço" como metáfora do compromisso |

---

## Sistema de Cores

| Token | Hex | Nome semântico | Justificativa |
|---|---|---|---|
| `cor.primaria` | `#C8882A` | Dourado-trigo | Cor do trigo maduro ao sol — calor, colheita, riqueza |
| `cor.secundaria` | `#4A2E1A` | Mogno fazenda | Madeira envelhecida, tradição, solidez rural |
| `cor.acento` | `#F2D5A0` | Palha dourada | Claridade, suavidade, leveza do campo at dawn |
| `cor.neutro` | `#8B6B4A` | Couro desgastado | Textos discretos, bordas, elementos de apoio |
| `cor.background` | `#1C1008` | Terra noturna | Profundidade do solo, riqueza que sustenta |
| `cor.gradiente` | `#3B1F0A → #1C1008` | Horizonte sertão | Transição do entardecer para a noite no campo |

### Uso por contexto
- **Botões CTA**: `cor.primaria` (#C8882A) com sombra warm
- **Cards e overlays**: `cor.secundaria` com 15–25% opacidade
- **Destaques e badges**: `cor.acento` (#F2D5A0) sobre fundo escuro
- **Bordas e separadores**: `cor.neutro` com 20–30% opacidade
- **Backgrounds de tela**: `cor.background` (#1C1008) sólido

---

## Tipografia

### Display — Playfair Display
- **Papel**: Títulos, nome do destinatário, headers de tela
- **Peso**: 700 (bold)
- **Caráter**: Nobreza editorial clássica — evoca tradição, jornal regional premium, elegância rural
- **Uso**: `.hero-nome`, nomes nas telas, títulos de seção

### Body — Lora
- **Papel**: Carta, flip cards, corpo de texto, descrições
- **Peso**: 400 regular, 500 medium, 400 italic
- **Caráter**: Serifado humanista — confortável como carta escrita à mão, intimidade do lido devagar
- **Uso**: Texto de carta, flip cards, descrições de conquistas

### Acento — Dancing Script
- **Papel**: Assinaturas, quotes, elementos cursivos
- **Peso**: 400, 600 semi-bold
- **Caráter**: Caligrafia elegante — assinatura em papel kraft, bilhete deixado na mesa
- **Uso**: "Com amor, [nome]", quotes da carta, elementos decorativos

### Mono — JetBrains Mono
- **Papel**: Contador de tempo, valores numéricos
- **Peso**: 400 regular, 700 bold
- **Caráter**: Contraste técnico-humano — o tempo medido com precisão mas vivido com emoção
- **Uso**: Tela03 (contador), badges de conquistas, timestamps

---

## Textura

| Campo | Valor |
|---|---|
| `textura.tipo` | `grain` |
| `textura.opacidade` | `0.06` |
| `textura.animacao` | null |

**Descrição**: Grão fino que evoca papel kraft, madeira serrada, chão de terra batida. Aplicado como overlay sutil sobre fundos escuros para dar profundidade orgânica sem ser decorativo em excesso.

---

## Grafismo

| Campo | Valor |
|---|---|
| `grafismo.padrao` | `wheat-spike` — espiga de trigo estilizada, SVG inline |
| `grafismo.borda` | `rounded-xl` (menos arredondado que o padrão — evoca frame de madeira) |
| `grafismo.sombra` | `warm` — sombra com temperatura quente, como luz de lampião |
| `grafismo.iconeSeta` | `↓` |

**Padrão SVG**: Espiga de trigo repetida como watermark sutil em heroes e fondos. Os grãos elipsoidais saem do eixo central como a espiga real. Cor primária com 4% de opacidade.

---

## Mascote Ori

**Emoji**: 🌾  
**Nome**: Ori  
**Papel**: Guia amoroso com sotaque de raiz — fala como quem cresceu ouvindo cantoria e aprendeu que amor se mostra no gesto, não no discurso.

### Pool de Frases

| # | Frase | Contexto |
|---|---|---|
| 1 | "Essa história tem raiz, tem chão... e tem muito amor." | Tela01 — Abertura |
| 2 | "O campo ensina: o que é plantado com cuidado, floresce bonito." | Tela02 — Carta |
| 3 | "Já faz um tempo que esse laço não se solta mais." | Tela03 — Contador |
| 4 | "As melhores histórias são as que a gente vive, não só as que conta." | Tela05 — Flip Cards |
| 5 | "Parabéns! Esse amor tem chão firme e coração grande." | Tela12 — Celebração |
| 6 | "Quem ama de verdade, planta e colhe junto." | Tela11 — Proposta |
| 7 | "Como a semente que vira árvore, nosso amor só cresce." | Tela04 — Fotos |

---

## Motion

| Campo | Valor | Descrição |
|---|---|---|
| `motion.entrada` | `fade-up` | Sobe do chão — como o sol que amanhece no horizonte |
| `motion.transicao` | `slide-horizontal` | Passagem lateral — como muda de cena na estrada |
| `motion.celebracao` | `fireworks` | Fogos de festa junina — explosão de cor e alegria |

**Velocidade geral**: Lenta e intencional. Durações entre 400ms–700ms. Easing suave (ease-out). Nada de spring agressivo — o agro é pausado, tem cadência.

---

## Aplicação por Tela

| Tela | Elemento de destaque | Token principal |
|---|---|---|
| TelaDesbloqueio | Ori com chapéu (🌾) pulsando suave | `cor.primaria` com glow warm |
| Tela01 — Abertura | Nome do destinatário em Playfair 4rem | `fonte.display` + `cor.acento` |
| Tela02 — Carta | Texto em Lora, assinatura em Dancing Script | `fonte.body` + `fonte.acento` |
| Tela03 — Contador | Números em JetBrains Mono dourado | `fonte.mono` + `cor.primaria` |
| Tela04 — Fotos | Borda `rounded-xl` com sombra warm | `grafismo.borda` + `grafismo.sombra` |
| Tela05 — Flip Cards | Cards com textura grain visível | `textura.tipo` + `cor.secundaria` |
| Tela11 — Proposta | Clímax: Ori grande, botão Sim em dourado saturado | `cor.primaria` saturada + glow |
| Tela12 — Final | Celebração fireworks em palha dourada | `cor.acento` + `motion.celebracao` |
