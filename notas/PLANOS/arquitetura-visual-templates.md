# Arquitetura Visual — Como Construir os 14 Templates

## Diagnóstico do Estado Atual

**O que existe:**
- `TemplateBase` (_base/index.tsx) com hooks compartilhados (navegação, dots, slots)
- `TemplateRomantico` com 12 telas hardcoded (Tela01-Tela12)
- `TemplateRouter` que mapeia `universo.principal → template`
- `lib/universos.ts` com config de cada universo (paleta, microcopys, Ori persona, frases, jogo)
- Narrativas de 12 telas em cada universo
- Anotações Tilda por universo

**O que falta:**
- 13 templates além do romântico (só `romantico` está registrado no router)
- As telas atuais (`Tela01Abertura`, `Tela02Carta`...) são **genéricas** — não usam a config do universo
- Não há sistema de "skins" — cada tela é um componente monolítico
- As animações Tilda não estão implementadas

---

## Proposta: Arquitetura de "Skins" sobre Base Comum

Em vez de 14 templates independentes, criamos **1 base comum** + **14 skins** que injetam estilo e comportamento específico.

```
components/experiencia/templates/
├── _base/
│   ├── index.tsx          # TemplateBase (hooks + layout)
│   ├── types.ts           # Tipos compartilhados
│   ├── TelaWrapper.tsx    # Envoltório de tela (já existe)
│   ├── DotProgress.tsx    # Barra de progresso (já existe)
│   ├── BtnContinuar.tsx   # Botão primário (já existe)
│   └── OriBase.tsx        # Ori flutuante (já existe)
│
├── skins/                 # 14 pastas, uma por universo
│   ├── viagem/
│   │   ├── index.tsx      # Skin principal (exporta TemplateViagem)
│   │   ├── particles.ts   # Config de partículas
│   │   └── telas/         # 12 telas específicas
│   │       ├── Tela01.tsx # Abertura: "Rota Iniciada"
│   │       ├── Tela02.tsx # Carta postal
│   │       ├── Tela03.tsx # Contador: km percorridos
│   │       ├── Tela04.tsx # Playlist: trilha da estrada
│   │       ├── Tela05.tsx # Galeria: cartões-postais
│   │       ├── Tela06.tsx # Flip cards: o que aprendemos
│   │       ├── Tela07.tsx # Timeline: mapa da jornada
│   │       ├── Tela08.tsx # Modo destino
│   │       ├── Tela09.tsx # Mapa estrelas
│   │       ├── Tela10.tsx # Jogo: aventura interativa
│   │       ├── Tela11.tsx # Proposta: próxima parada
│   │       └── Tela12.tsx # Final: a jornada continua
│   ├── historias/
│   ├── gamer/
│   ├── musica/
│   ├── evolucao/
│   ├── futebol/
│   ├── pet/
│   ├── astros/
│   ├── anime/
│   ├── motores/
│   ├── agro/
│   └── fe/
│
└── shared/                  # Componentes compartilhados entre skins
    ├── TelaCartaBase.tsx    # Carta com variações de estilo
    ├── TelaContadorBase.tsx # Contador com variações de estilo
    ├── TelaPlaylistBase.tsx # Playlist com variações de estilo
    ├── TelaGaleriaBase.tsx # Galeria com variações de estilo
    ├── TelaFlipCardsBase.tsx
    ├── TelaTimelineBase.tsx
    ├── TelaModoDestinoBase.tsx
    ├── TelaMapaEstrelasBase.tsx
    ├── TelaJogoBase.tsx
    ├── TelaPropostaBase.tsx
    └── TelaFinalBase.tsx
```

---

## Como Funciona a Skin

Cada `index.tsx` de skin recebe `PresenteContext` + `TemplateCallbacks` e renderiza o `TemplateBase`, passando um **mapa de telas customizadas**:

```tsx
// skins/viagem/index.tsx
import TemplateBase from '../_base'
import Tela01 from './telas/Tela01'
import Tela02 from './telas/Tela02'
// ... etc

export default function TemplateViagem({ ctx, callbacks }) {
  return (
    <TemplateBase
      ctx={ctx}
      callbacks={callbacks}
      skin="viagem"
      telas={{
        tela01: Tela01,
        tela02: Tela02,
        // ... todas as 12
      }}
    />
  )
}
```

O `TemplateBase` então:
1. Usa `useSlots(ctx)` para saber quais telas mostrar
2. Usa `useUniversoConfig(ctx.universo.principal)` para pegar a paleta/config
3. Para cada tela ativa, renderiza o componente do mapa de telas da skin
4. Se uma tela não estiver no mapa, cai no componente base genérico

---

## Componentes Shared: "Base + Skin Props"

Cada componente shared recebe props de skin para customizar sem reescrever:

```tsx
interface SkinProps {
  background: string
  primaryColor: string
  secondaryColor: string
  fonteDisplay: string
  particulas: string[]
  oriAura: string
  microcopys: ConfigUniverso['microcopys']
  frases: ConfigUniverso['frases']
}
```

**Exemplo — TelaCartaBase:**
- **Base:** layout de carta (fundo, papel, botão continuar)
- **Skin "viagem":** envelope com selo postal, papel textura de mapa
- **Skin "gamer":** README de jogo, fonte monospace, fundo escuro terminal
- **Skin "musica":** letra de música, papel de caderno de compositor
- **Skin "futebol":** bilhete de ingresso, rasgadura animada

A **estrutura visual é a mesma** (título, corpo, assinatura, CTA), mas a **pele muda**.

---

## Tokens Visuais por Universo (do `lib/universos.ts`)

Cada universo já tem na config:

| Token | Onde usar |
|---|---|
| `paleta.background` | Fundo de todas as telas |
| `paleta.textoPrincipal` | Títulos, headlines |
| `paleta.textoSecundario` | Subtítulos, legendas |
| `paleta.cards` | Fundo de cards/flip cards |
| `paleta.botoes` | Cor primária de CTA, dots, Ori |
| `paleta.particulas` | Descrição das partículas |
| `microcopys.contador` | Label do contador |
| `microcopys.galeria` | Label da galeria |
| `frases.abertura` | Headline da tela 01 |
| `frases.carta` | Subheadline da tela 02 |
| `ori.aura` | Descrição visual do Ori |
| `ori.capa` | Roupa do Ori |
| `jogo.personagem` | Skin do personagem no jogo |
| `jogo.cenario` | Descrição dos cenários |

**O que precisa adicionar:** tokens de animação:

```ts
animacao: {
  entrada: 'fade-in-up' | 'zoom-in' | 'slide-left'
  duracao: number
  easing: string
  particula: 'estrelas' | 'pixels' | 'sakura' | 'patinhas' | 'faíscas'
  loop: string[] // partículas em loop
}
```

---

## Implementação por Fases

### Fase 1: Refatorar TemplateBase para suportar skins
- [ ] `TemplateBase` aceitar prop `telas: Record<string, React.ComponentType>`
- [ ] Fallback para componentes genéricos quando tela não existe na skin
- [ ] Passar `SkinProps` para todas as telas via context

### Fase 2: Criar componentes Shared (base)
- [ ] `TelaCartaBase`, `TelaContadorBase`, `TelaPlaylistBase`, `TelaGaleriaBase`
- [ ] `TelaFlipCardsBase`, `TelaTimelineBase`, `TelaModoDestinoBase`
- [ ] `TelaMapaEstrelasBase`, `TelaJogoBase`, `TelaPropostaBase`, `TelaFinalBase`

### Fase 3: Implementar 3 skins prioritárias
- [ ] **Viagem** (universo mais forte, referências Tilda `/journey`)
- [ ] **Gamer** (jogo é diferencial, público jovem)
- [ ] **Música** (Spotify integration, player visual)

### Fase 4: Implementar skins restantes
- [ ] Histórias, Anime, Astros, Futebol, Evolução, Pet, Motores, Agro, Fé

### Fase 5: Polimento
- [ ] Animações Tilda (fade-in, parallax, hover effects)
- [ ] Partículas (react-tsparticles ou canvas custom)
- [ ] Som ambiente por universo
- [ ] Transições entre telas (Framer Motion AnimatePresence)

---

## Exemplo de Tela com Skin

```tsx
// skins/viagem/telas/Tela01.tsx
import { TelaAberturaBase } from '../../shared/TelaAberturaBase'

export default function Tela01Viagem({ ctx, onContinuar, skin }) {
  return (
    <TelaAberturaBase
      headline="A aventura de vocês começou antes de vocês perceberem"
      subheadline={skin.frases.abertura}
      efeito="bussola"
      onContinuar={onContinuar}
      skin={skin}
    >
      {/* Elemento específico da skin */}
      <BussolaAnimada apontaPara="destinatario" />
      <Particulas tipo="estrelas-douradas" />
    </TelaAberturaBase>
  )
}
```

O `TelaAberturaBase` cuida do layout, animação de entrada, dot progress, e botão continuar. A skin injeta o conteúdo específico.

---

## Decisões Críticas

1. **Não copiar o padrão do `TemplateRomantico`** (telas hardcoded como `Tela01Abertura` genérico). O novo sistema é **skin + base compartilhada**.

2. **As telas genéricas atuais viram `shared/*Base`** — são o fallback quando uma skin não implementa uma tela específica.

3. **Cada skin pode sobrescrever quantas telas quiser** — se não sobrescrever, usa o base.

4. **Animações Tilda são implementadas no `TelaWrapper`** — fade-in, parallax, scroll-reveal são comportamentos do wrapper, não de cada tela.

5. **Assets visuais (Ori, partículas, ícones)** são carregados via config do universo, não hardcoded.

---

## Próximo Passo

Aprovar esta arquitetura e começar a **Fase 1**: refatorar `TemplateBase` para suportar skins e criar o primeiro componente shared (`TelaAberturaBase`).
