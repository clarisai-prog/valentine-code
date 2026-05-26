# REGRAS — Sistema de Templates de Presentes
## Espaço AmOri | Versão 1.0 | Data: 2026-05-23

> Este documento é o contrato do sistema de templates. Qualquer pessoa (ou você mesma em outra sessão) que criar um novo template precisa ler apenas este arquivo.
> O código-fonte de referência está em `components/experiencia/templates/_base/index.tsx`.

---

## O que é um template

Um template é um arquivo React que recebe os dados do presente já normalizados (`PresenteContext`) e tem **liberdade total** para decidir como exibir isso: ordem das seções, layout, animações, tipografia, navegação, tudo.

Você pode criar um template que:
- Tem scroll infinito em vez de telas separadas
- Usa fullscreen por seção com transição cinematográfica
- Exibe tudo em uma única página longa
- Tem navegação lateral em vez de dots embaixo
- Apresenta a galeria como o elemento principal logo de início
- Qualquer outra coisa que você imaginar

---

## A única assinatura obrigatória

Todo template deve exportar um componente padrão com esta assinatura:

```typescript
import type { PresenteContext, TemplateCallbacks } from '../context'

interface Props {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}

export default function MeuTemplate({ ctx, callbacks }: Props) {
  // liberdade total aqui
}
```

Não mude os nomes dos tipos (`PresenteContext`, `TemplateCallbacks`). O roteador de templates depende disso.

---

## PresenteContext — o que você tem disponível

```typescript
interface PresenteContext {
  // ─── Pessoas ────────────────────────────────────────────────
  criador: {
    nome: string
    nascDiaMes: string | null   // formato "MM-DD", ex: "02-14"
  }
  destinatario: {
    nome: string
    apelido: string | null      // ex: "meu amor", "vida"
  }

  // ─── Universo visual ────────────────────────────────────────
  universo: {
    principal: string           // "cinema" | "viagem" | "gamer" | "musica" | "futebol" | "historias" | "astros" | "pet" | "anime" | "evolucao" | "fe" | "motores" | "agro"
    personalidades: string[]    // ex: ["Aventureiro", "Criativo"]
    hobbies: string[]           // ex: ["Música", "Viagem"]
  }

  // ─── História do casal ──────────────────────────────────────
  historia: {
    marcaZero: string | null    // ISO date — data em que começou
    dataEntrega: string | null  // ISO date — data que o criador quer entregar
    comoConheceram: string | null
    cidade: string | null
    momentoTipo: string | null  // "pedido_especial" | "comemorar_data" | "outro"
  }

  // ─── Conteúdo principal ─────────────────────────────────────
  carta: {
    texto: string | null        // carta de abertura
  }
  cartaFinal: {
    texto: string | null        // carta final (add-on Momento Final)
    assinatura: string | null
  }
  galeria: {
    fotos: string[]             // URLs do Supabase Storage — veja seção de imagens
  }
  playlist: {
    items: Array<{
      titulo: string
      artista: string | null
      urlOriginal: string       // link do Spotify / YouTube / etc.
    }>
  }
  flipCards: Array<{
    frente: string
    verso: string
  }>

  // ─── Linha do tempo e conquistas ────────────────────────────
  linhaTempo: Array<{
    titulo: string
    data: string                // ISO date
    icone: string | null        // emoji ou string
  }>
  conquistas: Array<{
    titulo: string
    descricao: string
    icone: string | null
  }>

  // ─── Módulos extras ─────────────────────────────────────────
  extras: {
    destino: {
      ativo: boolean
      signoCriador: string | null
      signoDestinatario: string | null
    }
    mapaEstrelas: {
      ativo: boolean            // addon Céu Estelar
      data: string | null       // data do encontro para gerar o mapa
    }
    jogo: {
      ativo: boolean            // addon Jogo Temático
    }
    proposta: {
      ativo: boolean
      texto: string | null      // pergunta customizada da proposta
      tipo: 'sim_nao' | 'pergunta_personalizada' | null
      jaRespondeu: boolean      // true se destinatário já respondeu
      resposta: string | null   // null se ainda não respondeu
    }
    momentoFinal: {
      ativo: boolean            // addon Momento Final
    }
  }

  // ─── Meta ────────────────────────────────────────────────────
  meta: {
    versao: 'v1' | 'v2'        // v1 = wizard antigo, v2 = novo
    hash: string                // identificador público do presente
    criadoEm: string            // ISO date
  }
}
```

---

## TemplateCallbacks — ações que o template pode disparar

```typescript
interface TemplateCallbacks {
  // Registra aceitação da proposta (SIM). Chame quando destinatário confirmar.
  onAcceitar: () => Promise<void>

  // Registra recusa da proposta (NÃO). Chame quando destinatário recusar.
  onRecusar: () => Promise<void>

  // Registra resposta de pergunta personalizada.
  onResponderPergunta: (resposta: string) => Promise<void>
}
```

---

## REGRAS OBRIGATÓRIAS

Estas 3 regras quebram o funcionamento do presente se ignoradas. Não são estéticas — são funcionais.

---

### REGRA 1 — Proposta precisa registrar resposta

Se `ctx.extras.proposta.ativo` for `true` e `ctx.extras.proposta.jaRespondeu` for `false`, o template **deve** apresentar ao destinatário uma forma de responder e chamar o callback correto.

```typescript
// Exemplo mínimo — o visual pode ser qualquer coisa
if (ctx.extras.proposta.ativo && !ctx.extras.proposta.jaRespondeu) {
  return (
    <div>
      <p>{ctx.extras.proposta.texto ?? 'Você aceita?'}</p>
      <button onClick={callbacks.onAcceitar}>Sim</button>
      <button onClick={callbacks.onRecusar}>Não</button>
    </div>
  )
}
```

O botão pode ser um coração pulsando, uma animação de estrelas, uma frase poética — o que você quiser. Mas `callbacks.onAcceitar()` ou `callbacks.onRecusar()` tem que ser chamado.

Se `ctx.extras.proposta.jaRespondeu` for `true`, pode exibir apenas o resultado (`ctx.extras.proposta.resposta`). Não exibir o formulário de novo.

Se `ctx.extras.proposta.ativo` for `false`, ignore completamente.

---

### REGRA 2 — Imagens devem usar tamanho intencional

As URLs de fotos em `ctx.galeria.fotos` vêm do Supabase Storage. Você controla o tamanho adicionando parâmetros na URL:

```
URL original:
https://xxxx.supabase.co/storage/v1/object/public/fotos/abc123.jpg

Com transform (recomendado):
https://xxxx.supabase.co/storage/v1/render/image/public/fotos/abc123.jpg?width=800&quality=80
```

**Parâmetros disponíveis:**
| Parâmetro | O que faz | Exemplo |
|---|---|---|
| `width` | Largura máxima em px | `width=800` |
| `height` | Altura máxima em px | `height=600` |
| `quality` | Qualidade JPEG (1-100) | `quality=80` |
| `resize` | Como encaixar | `resize=cover` / `resize=contain` |

**Tamanhos recomendados por uso:**
| Uso no template | Width sugerido |
|---|---|
| Thumbnail / grid de fotos | 400 |
| Imagem em destaque / hero | 800 |
| Fullscreen em mobile | 1080 |
| Thumbnail pequeno (lista) | 200 |

**Por que isso importa:** Uma foto de 4MB carregada full-size em mobile pode travar a experiência inteira. O Supabase serve a imagem já redimensionada no servidor — nenhum processamento extra no device.

```typescript
// Função helper disponível em context.ts
function fotoUrl(url: string, width: number, quality = 80): string {
  return url.replace(
    '/object/public/',
    `/render/image/public/`
  ) + `?width=${width}&quality=${quality}&resize=cover`
}

// Uso no template:
<img src={fotoUrl(foto, 800)} alt="" />
```

---

### REGRA 3 — Funcionar em 320px de largura

O presente é aberto no celular da pessoa que recebeu — muitas vezes um Android intermediário ou iPhone antigo. O layout precisa funcionar sem scroll horizontal e sem elementos cortados em 320px de largura.

Não precisa ser bonito em 320px, mas precisa ser usável. Textos precisam ser legíveis, botões precisam ser clicáveis.

Teste rápido no Chrome: DevTools → Dimensions → editar para 320 × 568.

---

## GUIDELINES — impacta mas é escolha sua

Estas não são regras. São avisos sobre impactos conhecidos. Você decide se vale o trade-off.

---

### Animações e `prefers-reduced-motion`

Alguns destinatários têm configuração de acessibilidade que pede menos movimento (epilepsia, enjoo de movimento). Se o template tiver animações intensas, é bom respeitá-la:

```css
@media (prefers-reduced-motion: reduce) {
  .minha-animacao {
    animation: none;
    transition: none;
  }
}
```

Ou em Framer Motion:
```typescript
const { prefersReducedMotion } = useReducedMotion()
<motion.div animate={prefersReducedMotion ? {} : { scale: [1, 1.2, 1] }} />
```

Ignorar isso não quebra nada — mas pode causar desconforto físico para algumas pessoas.

---

### Autoplay de áudio

Browsers bloqueiam autoplay de áudio sem interação do usuário. Se o template quiser tocar uma música automaticamente ao abrir, vai ser bloqueado silenciosamente.

Solução: só iniciar o áudio após o primeiro clique/toque do usuário. O template do base mostra como detectar essa primeira interação.

---

### Fontes customizadas

Se você importar fontes externas (Google Fonts, etc.) fora do `layout.tsx` do Next.js, pode causar flash de texto ou atraso de carregamento. O mais seguro é usar as fontes já carregadas no projeto (`--font-display`, `--font-body`) via CSS vars.

Se precisar de uma fonte exclusiva para um template, importe via `next/font` no próprio arquivo do template e passe como className.

---

### Carregar todas as fotos de uma vez

Se `ctx.galeria.fotos` tiver 15 fotos e você renderizar todas sem lazy loading, o browser vai fazer 15 requests simultâneos. Use `loading="lazy"` em `<img>` ou o componente `<Image>` do Next.js com `priority={false}`.

---

## Como registrar um novo template

**1. Crie a pasta e o arquivo:**
```
components/experiencia/templates/meu-tema/
  index.tsx       ← o template
```

**2. O arquivo deve exportar default com a assinatura correta:**
```typescript
import type { PresenteContext, TemplateCallbacks } from '../context'

export default function TemplateMeuTema({
  ctx,
  callbacks,
}: {
  ctx: PresenteContext
  callbacks: TemplateCallbacks
}) {
  // seu código
}
```

**3. Adicione uma linha no roteador:**
```typescript
// components/experiencia/templateRouter.tsx
// Usar next/dynamic (não React.lazy) — garante ssr: false e skeleton correto.
import dynamic from 'next/dynamic'

const TEMPLATES: Record<string, React.ComponentType<...>> = {
  romantico: dynamic(() => import('./templates/romantico'), { ssr: false }),
  meu_tema:  dynamic(() => import('./templates/meu-tema'),  { ssr: false }),  // ← aqui
}
```

**4. No banco, o campo `config_universo.principal` precisa ter o valor `"meu_tema"` para que o roteador carregue seu template.**

Pronto. Nenhum outro arquivo precisa ser tocado.

---

## O que a tela de desbloqueio faz (e o que o template não precisa fazer)

Antes do template ser renderizado, o sistema exibe a `TelaDesbloqueio` — onde o destinatário digita o nome para abrir o presente. Isso acontece fora do template, no `templateRouter.tsx`.

O template já recebe o `PresenteContext` com o destinatário autenticado. Você não precisa re-implementar o desbloqueio.

---

## Checklist antes de publicar um novo template

- [ ] Props seguem a assinatura `{ ctx: PresenteContext, callbacks: TemplateCallbacks }`
- [ ] Se `ctx.extras.proposta.ativo` → implementou botão que chama `callbacks.onAcceitar/onRecusar`
- [ ] Fotos usam parâmetros de transform na URL (ou `fotoUrl()` helper)
- [ ] Testou em 320px de largura sem scroll horizontal
- [ ] Adicionou a linha no `templateRouter.tsx`
- [ ] Verificou que o template funciona com `ctx` vazio/mínimo (presente sem fotos, sem playlist, sem extras)
- [ ] Não importa dados direto do banco — usa apenas o que está no `ctx`

---

## Arquivo de referência

`components/experiencia/templates/_base/index.tsx` — template funcional e anotado. Mostra como acessar cada campo do `ctx`, quando chamar cada callback, e como lidar com os casos onde campos são `null`. Não tem julgamento visual — é só código comentado.
