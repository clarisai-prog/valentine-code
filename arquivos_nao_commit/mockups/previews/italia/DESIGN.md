# DESIGN.md — Universo Viagem na Itália — AmOri

## Essência
- **Universo:** italia
- **Tom emocional:** atemporal, majestoso, íntimo
- **Emoção central:** admiração
- **Anti-padrão:** não é kitsch, não é pizza-cartão-postal, não é moderno-minimalista
- **Referência cultural:** Roma antiga, Renascimento italiano, Villas Toscana, mármore travertino, folha de ouro do Vaticano

## Sistema de Cores
| Token | Hex | Uso específico |
|-------|-----|----------------|
| `cor.primaria` | `#C9A86C` | Botões CTA, barra de progresso, score, valores do contador, borda do avatar Ori |
| `cor.secundaria` | `#3D3229` | Backgrounds de cards, painéis internos, papel da carta |
| `cor.acento` | `#8B9D77` | Bordas hover, pontos da linha do tempo, detalhes de vinhedo |
| `cor.neutro` | `rgba(232, 218, 195, 0.4)` | Textos secundários, timestamps, labels |
| `cor.background` | `#12120E` | Base de todas as telas — mármore escuro, noite romana |

## Tipografia
| Papel | Família | Peso | Uso |
|-------|---------|------|-----|
| display | Cinzel | 700 | Tela01 nome destinatário, Tela12 encerramento — evoca colunatas romanas |
| body | EB Garamond | 400 | Tela02 carta, Tela06 flip cards — legibilidade com alma de manuscrito |
| acento | Pinyon Script | 400 | Assinaturas, quotes, datas — caligrafia renascentista |
| mono | Space Mono | 400 | Tela03 contador (obrigatório), números tabulares |

## Textura & Atmosfera
- **Tipo:** `grain`
- **Opacidade:** `0.04`
- **Animação:** `drift` — movimento lento como névoa da Toscana ao amanhecer

## Grafismos
- **Padrão SVG:** Ramo de louro romano estilizado, repetido em overlay sutil (opacidade 0.08)
- **Border-radius:** `rounded-2xl`
- **Sombra:** `paper` — `2px 4px 12px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.1)`
- **Ícone de navegação:** Seta geométrica SVG (stroke, não emoji)

## Mascote Ori
- **Emoji/Símbolo:** `✦` (estrela-guia romana)
- **Frases:**
  1. "As colunas do tempo guardam essa história. Bem-vindo à pátria do amor eterno."
  2. "Cada dia ao seu lado é uma estrada que vale a pena percorrer."
  3. "Como os antigos romanos, vocês constroem um império de memórias."
  4. "Essa jornada foi abençoada pelos deuses. E ainda tem muito Vaticano pela frente."
  5. "Entre vinhedos e colunatas, existe um segredo que só você pode revelar."

## Motion
- **Entrada de tela:** `fade-up` — universal, suave, como névoa subindo
- **Transição entre telas:** `dissolve` — como o dissolve de filme antigo, contemplativo
- **Celebração:** `particles` — partículas douradas flutuando como pó de ouro

## Jogo (Tela10) — Cores do Canvas
| Elemento | Hex | Derivado de |
|----------|-----|-------------|
| bg | `#0D0C0A` | cor.background escurecido 20% |
| plataforma | `#2A231D` | mix cor.background + cor.primaria |
| player | `#C9A86C` | cor.primaria |
| portal | `#8B9D77` | cor.acento |

## Assets Necessários
- [ ] Fonte display: Cinzel — `https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&display=swap`
- [ ] Fonte body: EB Garamond — `https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&display=swap`
- [ ] Fonte acento: Pinyon Script — `https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap`
- [ ] Ícones: SVG inline geométricos (setas, corações, diamante, música, mapa, relógio, imagem)
- [ ] Padrão SVG: Ramo de louro romano inline
- [ ] Celebração: particles.js ou canvas custom com partículas douradas

## Nomes de Módulos Temáticos
| Módulo | Nome neste universo |
|--------|-------------------|
| Playlist (Tela04) | Canzoni della Nostra Strada |
| Galeria (Tela05) | Cartoline |
| FlipCards (Tela06) | Segreti del Cuore |
| LinhaTempo (Tela07) | Percorso della Nostra Storia |
| Conquistas (Tela12) | Memorie Conquistate |
