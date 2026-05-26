# Guia Completo de Animações Web — Tilda Education
> Mapeamento exaustivo de todas as 22 lições do curso `tilda.education/en/web-animation-course`.
> Referência técnica para implementar animações equivalentes no AmOri (Next.js + Framer Motion / GSAP).

---

## Índice

1. [Teoria Básica de Animação Web](#teoria)
2. [Animações de Entrada — Fade In](#fade-in)
3. [Hover em Botões](#hover-botoes)
4. [Hover em Cards e Tiles](#hover-cards)
5. [Comportamento no Scroll](#scroll)
6. [Animações Contínuas em Loop](#loop)
7. [Efeitos de Mouse — Hover sobre Texto](#hover-texto)
8. [Efeitos de Clique](#clique)
9. [Tabela Resumo de Técnicas](#tabela)
10. [Equivalentes React/Next.js](#equivalentes)

---

## 1. Teoria Básica de Animação Web {#teoria}

**Lição:** `/en/courses/webanimation/animation-theory/`

### Tipos de Animação

| Tipo | Uso | Plataforma |
|------|-----|-----------|
| **Funcional** | Torna a interface intuitiva — apps, produtos | Mobile/Web apps |
| **Decorativa** | Atrai atenção, evoca emoções | Landing pages |

### Duração Ideal (regra universal)

| Duração | Uso |
|---------|-----|
| **0.1s** | Movimentos instantâneos — hover, abas, galerias |
| **0.2–0.5s** | Aparecer de cards, listas, textos |
| **Acima de 1s** | Pode parecer cansativo — usar com cautela |

### Easing (Curvas de Suavização)

| Tipo | Comportamento | Quando usar |
|------|--------------|------------|
| `ease-in-out` | Acelera no início, desacelera no fim | **Mais natural — uso padrão** |
| `ease-in` | Acelera apenas no início (tipo lançamento) | Saída de elemento |
| `ease-out` | Desacelera apenas no fim | Entrada de elemento |
| `elastic` | Simula colisão e salto | Elementos lúdicos |
| `bounce` | Quica no final | Notificações, badges |
| `linear` | Velocidade constante | **Evitar — parece artificial** |

> **Curva Tilda padrão:** `cubic-bezier(0.19, 1, 0.22, 1)` — aceleração rápida → desaceleração gradual

**Ferramentas:** `cubic-bezier.com` · `easings.net`

### Coreografia (sequenciamento)

```
Exemplo de sequência bem construída:
  Título    → 1.2s, sem delay     (elemento-chave, aparece primeiro)
  Descrição → 0.7s, delay 0.3s   (suporte)
  Botão CTA → 1.0s, delay 0.8s   (ação, por último)
```

**Padrões de sequência:**
- **Paralela**: todos ao mesmo tempo (grupo único)
- **Com delay**: intervalos de ~0.3s entre elementos
- **Agrupamento**: combina paralela + delay

### 3 Regras de Ouro

1. Use animação em **elementos funcionais** — botões, menus, links ativos
2. Nunca deixe **atrasos ou travamentos** — qualidade acima de quantidade
3. Use com **moderação** — menos é mais

---

## 2. Animações de Entrada — Fade In {#fade-in}

### 2.1 Animação na Cover (Hero)
**Lição:** `/en/courses/webanimation/fadeincover/`

**Tipos disponíveis:**

| Efeito | Descrição |
|--------|-----------|
| `Fade In` | Surge gradualmente da transparência |
| `Fade In Up` | Sobe + aparece (mais comum em heroes) |
| `Fade In Down` | Desce do topo + aparece |
| `Fade In Left` | Entra pela esquerda + aparece |
| `Fade In Right` | Entra pela direita + aparece |
| `Zoom In` | Cresce a partir de um ponto central |

**Parâmetros configuráveis:**

| Parâmetro | Valores típicos | Efeito |
|-----------|----------------|--------|
| `duration` | 0.5s – 5s | Velocidade da animação |
| `delay` | 0s – 1.9s | Atraso para sequenciamento |
| `distance` | 30px – 150px | Distância percorrida |
| `scale` | 30% – 90% | Tamanho inicial (Zoom In) |

**Exemplos reais de configuração:**

```
// Cover Corporativa
heading:    Fade In Up  | distance: 100px | duration: 1s   | delay: 0s
subheading: Fade In Up  | distance: 30px  | duration: 1s   | delay: 0.1s
botão 1:    Fade In Up  | distance: 30px  | duration: 1s   | delay: 0.7s
botão 2:    Fade In Up  | duration: 1s    | delay: 0.8s

// Pizzeria
logo:       Zoom In     | scale: 90%      | duration: 1s
heading:    Fade In Up  | distance: 100px | duration: 4s
subheading: Fade In Up  | distance: 50px  | duration: 1s   | delay: 0.3s

// Portfolio
nome:       Fade In     | duration: 5s
subheading: Fade In Right | distance: 50px | duration: 1.4s | delay: 0.5s
```

---

### 2.2 Animação de Listas e Cards
**Lição:** `/en/courses/webanimation/fadeincards/`

**Casos de uso:** Reviews, serviços, benefícios, FAQ, equipe, estudos de caso

| Efeito | Duração | Distância | Uso |
|--------|---------|-----------|-----|
| `Fade In Up` | 1s | 100px | Cards de equipe, reviews |
| `Fade In Down` | 1.8s | 15px | Estudos de caso sutis |
| `Fade In Left/Right` | 1s | 100px | Imagens alternadas |
| `Zoom In` | 1.5–2s | 75–85px | Ícones e marcadores |

---

## 3. Hover em Botões {#hover-botoes}

### 3.1 Hover Effect em Botão
**Lição:** `/en/courses/webanimation/hoverbutton/`

Efeitos quando o mouse passa sobre o botão:

| Efeito | Propriedade CSS | Exemplo |
|--------|----------------|---------|
| Mudança de cor | `background-color` | Azul → Verde |
| Inversão | `filter: invert(1)` | Escuro → Claro |
| Escala | `transform: scale(1.05)` | Cresce levemente |
| Transparência | `opacity: 0.8` | Fica levemente transparente |
| Sombra | `box-shadow` | Profundidade |
| Movimento | `transform: translateY(-3px)` | Sobe levemente |

---

### 3.2 Botão com Forma que Muda ao Hover
**Lição:** `/en/courses/webanimation/buttonshape/`  
**Template ID:** `19528180`

**Mecanismo de substituição de elemento:**

```
Estrutura:
  [Botão base]     ← visível por padrão
  [Botão hover]    ← sobreposto, pointer-events: none

Evento: hover sobre Botão base
  Step 1: duration 0s,   opacity 0%   (Botão hover invisível)
  Step 2: duration 0.1s, opacity 100% (Botão hover aparece)
```

> `pointer-events: none` no elemento superior permite que cliques "atravessem" até o botão real.

---

## 4. Hover em Cards e Tiles {#hover-cards}

### 4.1 Card e Tile Hover Effect
**Lição:** `/en/courses/webanimation/hovercards/`

**6 efeitos principais:**

| Efeito | Configuração | Uso |
|--------|-------------|-----|
| **Shadow** | `box-shadow` ao hover | Elevação do card |
| **Filter Darkening** | `color filter: #000000` | Escurecimento da imagem |
| **Content Reveals** | opacity 0 → 100 | Mostrar texto oculto |
| **Scale** | `scale: 93%` → 100% | Zoom suave da imagem |
| **Image Swap** | troca `src` da imagem | Produto em cores diferentes |
| **Card Shift** | `transform: translateY(-8px)` | Card sobe levemente |

**Parâmetros do Scale:**
- Scale: 93% → hover → 100%
- Opacity: 80–100%
- Duration: 0.3s

**Blocos Tilda:** `TE100` (tiles) · `Zero Block` (customizado)

---

## 5. Comportamento no Scroll {#scroll}

### 5.1 Texto Fixo no Scroll
**Lição:** `/en/courses/webanimation/textfix/`

Elementos "grudam" na tela enquanto o conteúdo passa por baixo.

**3 parâmetros:**

| Parâmetro | Função |
|-----------|--------|
| `Fixing Area` | Onde na tela fica preso (topo/centro/base) |
| `Trigger Offset` | Ponto de início da fixação (em px) |
| `Distance` | Quantos px percorre em modo fixo |

**Exemplo prático (dois quadrados 100×100px, separados por 300px):**
```
Objeto superior: Trigger offset = 0px  → gruda no centro imediatamente
Objeto inferior: Trigger offset = 100px → gruda quando toca o primeiro
Distance do inferior = 300px (distância total − altura do elemento)
```

**Caso de uso:** Mensagens tipográficas grandes e interativas durante scroll

---

### 5.2 Movimentos Multi-Direcionais no Scroll
**Lição:** `/en/courses/webanimation/moveonscroll`  
**Template ID:** `19528111`

Múltiplos objetos se movem em direções diferentes conforme o scroll (horizontal + vertical simultâneo). Ideal para ilustrações narrativas e demonstrações de produto.

---

### 5.3 Mover Elementos ao Longo da Tela
**Lição:** `/en/courses/webanimation/alongscreen`  
**Template ID:** `19528369`

Efeito "Ping Pong" — objetos se deslocam horizontalmente enquanto o usuário scrolla verticalmente.

**Propriedade:** `transform: translateX()` vinculado ao progresso do scroll.

**Uso:** Navegação na página, controle da atenção do usuário.

---

### 5.4 Alterar Transparência no Scroll
**Lição:** `/en/courses/webanimation/transparent/`  
**Template ID:** `19528119`  
⚠️ **Requer viewport > 1200px**

Elemento começa invisível (`opacity: 0`) e vai ganhando opacidade proporcionalmente ao scroll.

```javascript
// Lógica do efeito
window.addEventListener('scroll', () => {
  const progress = window.scrollY / maxScroll
  element.style.opacity = progress // 0 → 1
})
```

---

### 5.5 Fixar Elementos no Scroll
**Lição:** `/en/courses/webanimation/fix-on-scroll`  
**Template ID:** `19528124`

Ilustrações ou imagens ficam "presas" enquanto o texto flui ao redor — ideal para artigos longos. Equivalente ao `position: sticky` do CSS.

**Casos de uso:** Artigos com imagem fixa, navegação por âncoras, sidebars ilustrativas

---

### 5.6 Redimensionar Elementos no Scroll
**Lição:** `/en/courses/webanimation/size/`  
**Template ID:** `19528140`  
⚠️ **Requer viewport > 1200px**

Elementos crescem ou encolhem conforme o scroll, criando fundos dinâmicos.

**Uso:** Fundos dramáticos, hero sections impactantes

---

### 5.7 Parallax no Scroll
**Lição:** `/en/courses/webanimation/scroll-parallax/`  
**Template ID:** `19528147`

Elementos em camadas se movem em velocidades diferentes durante o scroll, criando profundidade 3D.

```javascript
// Lógica do parallax
window.addEventListener('scroll', () => {
  layers.forEach((layer, i) => {
    const speed = (i + 1) * 0.3
    layer.style.transform = `translateY(${window.scrollY * speed}px)`
  })
})
```

**Exemplo:** Sistema solar — cada planeta em velocidade diferente.

---

## 6. Animações Contínuas em Loop {#loop}

### 6.1 Montar Elemento a partir de Partes
**Lição:** `/en/courses/webanimation/collectelement/`  
**Template ID:** `19528099`

8 peças de um Game Boy se animam sequencialmente até compor o produto completo.

**Uso:** Instruções de montagem, explicação visual de composição de produto

---

### 6.2 Loop de Múltiplos Elementos
**Lição:** `/en/courses/webanimation/loop-animation`  
**Template ID:** `19528109`

Múltiplos elementos animam de forma coordenada com timing diferente, criando histórias visuais.

**Exemplo:** Cena marinha com navio, peixes e ondas em movimento contínuo.

**Dica:** Varie o timing de cada elemento para evitar sincronização excessiva — o resultado é mais orgânico.

---

### 6.3 Animação de Texto
**Lição:** `/en/courses/webanimation/text-animation/`  
**Template ID:** `19528113`  
**Editor:** Zero Block (Tilda)

Composições tipográficas animadas — textos que entram, saem, se transformam ou aparecem letra por letra.

---

### 6.4 Rotação em Loop
**Lição:** `/en/courses/webanimation/looped-rotation`  
**Template ID:** `19528128`

Logos circulares e textos em arco que giram continuamente.

```css
/* Equivalente CSS */
@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
.rotating-logo {
  animation: spin 8s linear infinite;
}
```

**Uso:** Selos circulares, badges rotativos, logos animados

---

### 6.5 Efeito News Ticker
**Lição:** `/en/courses/webanimation/newsticker/`  
**Template ID:** `19528143`

Texto ou elementos se movem horizontalmente de forma contínua e repetitiva — fita de notícias.

```css
/* Equivalente CSS */
@keyframes ticker {
  from { transform: translateX(100%); }
  to   { transform: translateX(-100%); }
}
.ticker {
  animation: ticker 20s linear infinite;
  white-space: nowrap;
}
```

**Casos de uso:** Promoções, avisos, coleções, anúncios de e-commerce

---

## 7. Efeitos de Mouse — Hover sobre Texto {#hover-texto}

> Todos os efeitos desta seção usam o mesmo mecanismo base:
> `Step 1: duration 0s, opacity 0%` → `Step 2: duration 0.1s, opacity 100%`

### 7.1 Parallax no Movimento do Mouse
**Lição:** `/en/courses/webanimation/parallax-mouse-move/`  
**Template ID:** `20945184`  
⚠️ **Requer viewport > 1200px**

Elementos em camadas se deslocam conforme o cursor se move, criando profundidade 3D interativa.

```javascript
// Lógica do mouse parallax
document.addEventListener('mousemove', (e) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 2
  const y = (e.clientY / window.innerHeight - 0.5) * 2
  layers.forEach((layer, i) => {
    const depth = (i + 1) * 10
    layer.style.transform = `translate(${x * depth}px, ${y * depth}px)`
  })
})
```

---

### 7.2 Imagem Aparece ao Hover sobre Texto
**Lição:** `/en/courses/webanimation/image-on-hover/`  
**Template ID:** `19528156`

```
Trigger: Header (texto)
Event:   Hover
Config:
  Imagem: pointer-events: none
  Step 1: duration 0s,   opacity 0%
  Step 2: duration 0.1s, opacity 100%
```

**Uso:** Portfólios, galerias, apresentação de projetos

---

### 7.3 Foto Aparece na Coluna ao Hover
**Lição:** `/en/courses/webanimation/photo-on-hover`  
**Template ID:** `19528158`

Variação do anterior — imagem aparece em coluna lateral separada ao hover sobre título de lista.

```
Trigger: Header da lista
Event:   Hover
Imagem surge na coluna da direita com fade 0.1s
```

**Uso:** Portfólios fotográficos com navegação por texto

---

### 7.4 Elemento Aparece ao Hover
**Lição:** `/en/courses/webanimation/textelement/`  
**Template ID:** `19528162`

```
Trigger: Heading com nome de idioma
Event:   Hover
Step 1: duration 0s,   opacity 0%,  scale 100%
Step 2: duration 0.1s, opacity 100%, scale 250%
```

A imagem/elemento aparece ampliada (250% de escala).

**Uso:** Dicionários interativos, legendas contextuais, tooltips visuais

---

### 7.5 Card Aparece ao Hover sobre Imagem
**Lição:** `/en/courses/webanimation/photocard/`  
**Template ID:** `19528164`

```
Trigger: Imagem
Event:   Hover
Step 1: duration 0s,   opacity 0%,   translateY: 0px
Step 2: duration 0.1s, opacity 100%, translateY: -50px
```

Card sobe 50px e aparece — efeito de revelação com movimento.

**Uso:** Portfólios, galerias de projeto com descrição, produtos

---

### 7.6 Destacar Texto ao Hover
**Lição:** `/en/courses/webanimation/texthighlight/`  
**Template ID:** `19528166`

Forma colorida (amarelo) aparece atrás do texto ao hover.

```
Trigger: Texto
Event:   Hover
Elemento background: posicionado atrás do texto, pointer-events: none
Step 1: duration 0s,   opacity 0%
Step 2: duration 0.1s, opacity 100%
```

**Uso:** CTAs, palavras-chave, destaques interativos

---

### 7.7 Cards Aparecem ao Hover (guia interativo)
**Lição:** `/en/courses/webanimation/cardsonhover/`  
**Template ID:** `19528188`

Cards com informações detalhadas aparecem ao hover sobre seções de um guia.

**Uso:** Guias educacionais, exploradores de conteúdo, menus com preview

---

## 8. Efeitos de Clique {#clique}

### 8.1 Efeitos ao Hover e Clique
**Lição:** `/en/courses/webanimation/clickandhover/`  
**Template ID:** `19528168`

```
Trigger: Texto
Event:   Click (ou Hover)
Step 1: duration 0s,   opacity 0%
Step 2: duration 0.1s, opacity 100%
```

Pode alternar entre hover e click como gatilho — estrutura idêntica, só muda o tipo de evento.

---

### 8.2 Animação em Cascata ao Clicar
**Lição:** `/en/courses/webanimation/multipleitems/`  
**Template ID:** `19528173`

Múltiplos elementos animam em onda sequencial ao clique.

```
Trigger: Header
Event:   Click

Cada elemento executa:
  Step 1: duration 0.1s, translateY: -100px  (sobe)
  Step 2: duration 0.1s, translateY: 0px     (volta)

Com delays progressivos:
  Elemento 1: delay 0.0s
  Elemento 2: delay 0.2s
  Elemento 3: delay 0.4s
  Elemento 4: delay 0.6s
  Elemento 5: delay 0.8s
  Elemento 6: delay 1.0s
  Elemento 7: delay 1.2s
```

**Resultado:** Efeito de onda/cascata visual

---

### 8.3 Cards Aparecem ao Clicar no Título
**Lição:** `/en/courses/webanimation/titlecards/`  
**Template ID:** `19528179`

```
Trigger: Heading + Descrição
Event:   Click

Card (aparece):
  Step 1: duration 0s,   opacity 0%,   translateY: 0px
  Step 2: duration 0.2s, opacity 100%, translateY: -417px

Descrição (some):
  Step 1: visível
  Step 2: duration 0.2s, opacity 0%, translateY: -145px
```

Quando clica no título, a descrição some e o card aparece em seu lugar — transição coordenada de dois elementos.

**Uso:** Seções expansíveis, acordeons, revelação de conteúdo extra

---

## 9. Tabela Resumo de Técnicas {#tabela}

| # | Técnica | Trigger | Propriedades | Template ID | Complexidade |
|---|---------|---------|-------------|-------------|-------------|
| 1 | Fade In Cover | Scroll/Load | opacity, translateY, scale | — | ⭐ |
| 2 | Fade In Cards | Scroll | opacity, translateY | — | ⭐ |
| 3 | Button Hover | Hover | background, scale, opacity | — | ⭐ |
| 4 | Card Hover | Hover | scale, opacity, translateY | — | ⭐⭐ |
| 5 | Button Shape Change | Hover | opacity, pointer-events | 19528180 | ⭐⭐ |
| 6 | Text Fix on Scroll | Scroll | position sticky, offset | — | ⭐⭐ |
| 7 | Multi-Direction Scroll | Scroll | translateX, translateY | 19528111 | ⭐⭐⭐ |
| 8 | Move Along Screen | Scroll | translateX | 19528369 | ⭐⭐ |
| 9 | Transparency on Scroll | Scroll | opacity | 19528119 | ⭐⭐ |
| 10 | Fix on Scroll | Scroll | position sticky | 19528124 | ⭐⭐ |
| 11 | Resize on Scroll | Scroll | scale | 19528140 | ⭐⭐⭐ |
| 12 | Parallax Scroll | Scroll | translateY multi-layer | 19528147 | ⭐⭐⭐ |
| 13 | Assemble Element | Load/Trigger | translateX/Y, delay | 19528099 | ⭐⭐⭐ |
| 14 | Loop Multi-Elements | Loop | animation, keyframes | 19528109 | ⭐⭐ |
| 15 | Text Animation | Load/Loop | clip-path, opacity | 19528113 | ⭐⭐ |
| 16 | Looped Rotation | Loop | rotate, animation | 19528128 | ⭐ |
| 17 | News Ticker | Loop | translateX infinite | 19528143 | ⭐ |
| 18 | Mouse Parallax | Mouse Move | translateX/Y por mouse | 20945184 | ⭐⭐⭐ |
| 19 | Image on Text Hover | Hover | opacity, pointer-events | 19528156 | ⭐⭐ |
| 20 | Photo in Column Hover | Hover | opacity | 19528158 | ⭐⭐ |
| 21 | Element on Text Hover | Hover | opacity, scale 250% | 19528162 | ⭐⭐ |
| 22 | Card on Image Hover | Hover | opacity, translateY -50px | 19528164 | ⭐⭐ |
| 23 | Text Highlight Hover | Hover | opacity (background element) | 19528166 | ⭐⭐ |
| 24 | Cards on Hover (guide) | Hover | opacity, transform | 19528188 | ⭐⭐ |
| 25 | Click + Hover Effects | Click/Hover | opacity | 19528168 | ⭐⭐ |
| 26 | Cascade Click Animation | Click | translateY, delay progressivo | 19528173 | ⭐⭐⭐ |
| 27 | Cards by Click Title | Click | opacity, translateY | 19528179 | ⭐⭐⭐ |

---

## 10. Equivalentes React/Next.js {#equivalentes}

Como implementar as mesmas técnicas no AmOri sem Tilda.

### Bibliotecas recomendadas

| Biblioteca | Melhor para | Instalação |
|-----------|------------|-----------|
| **Framer Motion** | Fade In, Hover, Scroll-triggered | `npm i framer-motion` |
| **GSAP + ScrollTrigger** | Parallax, Scroll complex, Timeline | `npm i gsap` |
| **CSS Animations** | Loop, Ticker, Rotation | nativo |
| **Intersection Observer** | Fade In ao entrar na viewport | nativo |

---

### Fade In ao Scroll (Framer Motion)

```tsx
import { motion } from 'framer-motion'

const FadeInUp = ({ children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 60 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.8, delay, ease: [0.19, 1, 0.22, 1] }}
    viewport={{ once: true }}
  >
    {children}
  </motion.div>
)
```

---

### Hover em Card (Framer Motion)

```tsx
<motion.div
  whileHover={{ scale: 1.03, y: -8 }}
  transition={{ duration: 0.3, ease: 'easeOut' }}
>
  {card}
</motion.div>
```

---

### Parallax no Scroll (GSAP + ScrollTrigger)

```tsx
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const ParallaxLayer = ({ children, speed = 0.3 }) => {
  const ref = useRef(null)
  useEffect(() => {
    gsap.to(ref.current, {
      y: () => window.innerHeight * speed,
      ease: 'none',
      scrollTrigger: { trigger: ref.current, scrub: true }
    })
  }, [])
  return <div ref={ref}>{children}</div>
}
```

---

### Mouse Parallax (hook customizado)

```tsx
import { useState, useEffect } from 'react'

const useMouseParallax = (depth = 10) => {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2 * depth
      const y = (e.clientY / window.innerHeight - 0.5) * 2 * depth
      setPos({ x, y })
    }
    window.addEventListener('mousemove', handle)
    return () => window.removeEventListener('mousemove', handle)
  }, [depth])
  return pos
}
```

---

### News Ticker (CSS puro)

```css
@keyframes ticker {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}

.ticker-wrapper {
  overflow: hidden;
  white-space: nowrap;
}

.ticker-content {
  display: inline-flex;
  animation: ticker 20s linear infinite;
}
/* Duplicar o conteúdo para loop perfeito */
```

---

### Rotação em Loop (CSS puro)

```css
@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

.rotating {
  animation: spin 8s linear infinite;
}
```

---

### Imagem aparece ao Hover sobre Texto

```tsx
const [hoveredItem, setHoveredItem] = useState(null)

// Na lista de itens:
<li
  onMouseEnter={() => setHoveredItem(item.id)}
  onMouseLeave={() => setHoveredItem(null)}
>
  {item.title}
</li>

// Coluna de imagem:
<motion.img
  src={items.find(i => i.id === hoveredItem)?.image}
  animate={{ opacity: hoveredItem ? 1 : 0 }}
  transition={{ duration: 0.1 }}
/>
```

---

### Animação em Cascata ao Clique

```tsx
const [triggered, setTriggered] = useState(false)

const items = Array.from({ length: 7 })

<button onClick={() => setTriggered(t => !t)}>Click</button>

{items.map((_, i) => (
  <motion.div
    key={i}
    animate={triggered
      ? { y: [-100, 0] }
      : { y: 0 }}
    transition={{ duration: 0.1, delay: i * 0.2 }}
  />
))}
```

---

## Prioridade de Implementação para o AmOri

| Animação | Impacto | Esforço | Prioridade |
|----------|---------|---------|-----------|
| Fade In ao scroll (cards, seções) | Alto | Baixo | 🔴 Alta |
| Hover em cards do wizard | Alto | Baixo | 🔴 Alta |
| News Ticker (rodapé ou banner) | Médio | Baixo | 🟡 Média |
| Rotação em loop (logo/selos) | Médio | Baixo | 🟡 Média |
| Mouse Parallax (hero da landing) | Alto | Médio | 🟡 Média |
| Parallax no scroll (landing) | Alto | Médio | 🟡 Média |
| Imagem aparece ao hover (lista) | Alto | Médio | 🟡 Média |
| Text Highlight ao hover | Médio | Baixo | 🟡 Média |
| Cascata ao clique | Médio | Alto | 🟢 Baixa |
| Cards por título ao clique | Médio | Alto | 🟢 Baixa |
| Assemble Element | Alto | Alto | 🟢 Baixa |

---

*Fonte: `tilda.education/en/web-animation-course` — 22 lições mapeadas em 23/05/2026.*
