# Zero Block — Guia Completo
> Fonte: `tilda.education/en/articles-zero-block`  
> Como criar layouts únicos usando o editor visual Zero Block da Tilda.

---

## O que é Zero Block

Editor visual livre da Tilda onde cada elemento é posicionado manualmente com controle total de pixel. É a diferença entre blocos pré-desenhados (limitados) e design completamente customizado.

**Equivalente no AmOri:** É como usar CSS absoluto/grid customizado ao invés de componentes Tailwind prontos.

---

## 13 Recursos Principais

| Recurso | O que faz |
|---------|-----------|
| **Control each element** | Posicionar e ajustar cada elemento por tamanho de tela |
| **Layers** | Sobrepor elementos criando profundidade (`⌘+L` ou `Ctrl+L`) |
| **Screen edges & grid** | Posicionar relativo ao grid 12-colunas ou bordas |
| **Custom breakpoints** | De 320px a 2560px, breakpoints customizados |
| **Advanced typography** | Liberdade criativa total em tipografia |
| **Guides** | Guias visuais para controle preciso de alinhamento |
| **Artboard zoom** | Zoom de 20% a 300% |
| **Flexible image positioning** | Ajuste manual de imagens dentro de formas |
| **Groups as objects** | Combinar múltiplos elementos como objeto único |
| **Opacity** | Controle de transparência e sombras |
| **Plates** | Painéis coloridos e cartões de conteúdo |
| **Video** | YouTube, Vimeo, Kinescope, iFrame, MP4, WebM |
| **HTML embed** | Inserir código HTML customizado |

**Recursos extras:** Tooltip, Feedback Form, Vector Editor, Step-By-Step Animation, Parallax, Fixed elements, Auto Layouts

---

## Quando Usar Zero Block

### Caso 1 — Transferir design do Figma para web
Grid de 12 colunas compatível com padrões de design.

### Caso 2 — Nenhum bloco pré-desenhado serve

**2.1 Layout não-convencional**
- Espaço em branco proposital
- Composição minimalista
- Arranjo fora do padrão

**2.2 Formas complexas**
- Formas irregulares e 3D
- Composições de texto com formas
- Controle preciso de cada elemento

**2.3 Layers (camadas)**
- Sobreposição de imagens, textos e painéis
- Efeitos dimensionais
- Depth visual

**2.4 Composições multi-elemento**
- Textos, imagens, linhas, painéis, botões combinados
- Agrupamento como objetos únicos
- Combinação de animação + margem + sombra

**2.5 Hover Effects**
- Mudanças de aparência ao passar o mouse
- Aplicações em artigos e infográficos

### Caso 3 — Modificar bloco pré-desenhado (8 etapas)
1. Adicionar bloco desejado
2. Clicar "Convert to Zero Block"
3. Clicar "Block Editor"
4. Fazer mudanças
5. Ajustar distâncias
6. Adicionar ícones e textos
7. Ajustar indents e comprimentos
8. Adaptar para diferentes telas

---

## Quando NÃO usar Zero Block

- Blocos pré-desenhados são suficientes → usar blocos padrão
- Só precisa ajustar paddings para mobile → sistema de paddings padrão
- Espaçamento simples em grid 12-colunas → blocos pré-desenhados são mais rápidos

---

## Como Usar Zero Block

### Interface

Três temas: Standard · Light · Dark

### Elementos disponíveis

**Video**
- Fontes: YouTube, Vimeo, Kinescope, iFrame, MP4, WebM
- Config: autoplay, looping, start/end time, cover customizado
- Parâmetros: tamanho, aspect ratio, opacity, sombras, animação

**HTML Embed**
- Elementos interativos customizados
- Posicionamento ajustável por tela

**Tooltip**
- Pop-ups ao passar o mouse
- Config: cor, sombra, tamanho
- Suporte a ícone em círculo ou imagem

**Feedback Form**
- Formulários horizontais ou verticais
- Personalização de mensagens e estilos

**Vector Editor**
- Criar e editar SVGs
- Formas customizadas

### Posicionamento de Elementos

- Coordenadas relativas a 4 lados ou grid
- Opacity + Shadow
- Rotação
- Atribuição de links

**Rulers e Guides:**
- Linhas horizontais no topo
- Linhas verticais na esquerda
- Atalho: Settings → Show Rulers

### Tamanho dos Elementos

- Pixels ou porcentagem
- Redimensionamento responsivo

---

## Efeitos Disponíveis

### Hover Effects
- Botões com tamanho customizável
- Transparência ajustável
- URL atribuível

### Background Fixo ao Scroll
- `behavior: fixed` para imagens de fundo
- Efeito de parallax contínuo

### Long Scrolling
- Window container height como % da tela
- Elementos posicionáveis no bottom

### Overflow (elementos fora do bloco)
- Sobrepor a blocos adjacentes
- Config X e Y separados
- Útil para step-by-step animations

### Bloco Fixo ao Scroll
- Fixar o bloco inteiro no topo ou bottom
- Appear Offset (delay)
- Animações: Fade In ou Slide Up/Down

---

## Responsividade

**5 resoluções base:** 320px · 480px · 640px · 960px · 1200px

**Breakpoints customizados:** 320px a 2560px

**Boas práticas:**
- Customizar cada resolução manualmente
- Desabilitar blocos para baixa resolução
- Simplificar layouts em telas pequenas
- Clear Adaptive Design: botão direito → "Clear Adaptive Design"

---

## Animação no Zero Block

### Appearance Animation

| Tipo | Comportamento |
|------|--------------|
| `Fade In` | Aparece gradualmente |
| `Fade In Up` | Sobe + aparece |
| `Fade In Down` | Desce + aparece |
| `Fade In Left` | Entra da direita |
| `Fade In Right` | Entra da esquerda |
| `Zoom In` | Cresce de um ponto |

**Parâmetros:**
- `Duration` — duração em segundos
- `Distance` — espaço entre posição inicial e final
- `Scale` — tamanho inicial em % do original
- `Delay` — atraso em segundos
- `Trigger Offset` — distância da borda da tela

### Step-By-Step Animation

**4 eventos:**
- `On Scroll` — aparece/move durante scroll
- `On Screen` — acionado quando entra na tela
- `On Hover` — ao passar o mouse
- `On Click` — ao clicar

**Configurações:**
- `Start Trigger` — Window Top / Center / Bottom
- `Trigger Offset` — distância em px do trigger
- `Loop` — infinito ou uma única vez
- `Easing` — 29 tipos de suavização com curvas de Bézier

**Steps:**
- Scroll animations: medidas em pixels
- Outras: medidas em segundos
- Cada step altera: Move, Scale, Opacity, Rotate, Fix

### Parallax

**On Scroll:**
- Range 0–100: mais lento que o scroll
- Range 100–200: mais rápido que o scroll

**On Mouse Move:**
- Elemento move oposto ao cursor
- Range vertical e horizontal customizável

### Fixing Elements On Scroll

- Trigger: top edge / bottom edge / centre
- Trigger Offset: distância da borda

---

## Auto Layout

"Técnica de design que permite criar layouts rapidamente, mudar conteúdo e adaptar para diferentes resoluções"

**Uso:** Cartões, botões com múltiplos elementos, menu items  
**Benefícios:** Alinhamento automático, adaptação responsiva, troca de conteúdo fácil

---

## Erros Comuns

| Erro | Solução |
|------|---------|
| Ignorar adaptabilidade | Testar em todas as resoluções manualmente |
| Elementos relacionados em posicionamentos diferentes | Usar Grid Container ou Window Container |
| Texto saindo do grid | Manter texto dentro das bordas da grid |

---

## Links de Demos ao Vivo

| Demo | URL |
|------|-----|
| Elements Appear & Move | `jungle.step-by-step-demo.tilda.ws` |
| Making Up Element | `gameboy.step-by-step-demo.tilda.ws` |
| Moving Elements | `pingpong.step-by-step-demo.tilda.ws` |
| Multi-Directional | `fly.step-by-step-demo.tilda.ws` |
| Fixing Elements | `swinton.step-by-step-demo.tilda.ws` |
| Resizing Elements | `background.step-by-step-demo.tilda.ws` |
| News Ticker | `newsticker.step-by-step-demo.tilda.ws` |
| Looped Animation | `ship.step-by-step-demo.tilda.ws` |
| Text Animation | `text.step-by-step-demo.tilda.ws` |
| Parallax | `solar-system.step-by-step-demo.tilda.ws` |

---

*Fonte: tilda.education/en/articles-zero-block — mapeado em 23/05/2026*
