# UX/UI AUDIT — AmOri Valentine
**Data:** 2026-05-27  
**Escopo:** `valentine-nextjs/` — wizard `/criar`, experiência `/p/[slug]`, dashboard  
**Método:** Code review + análise de DESIGN.md contra implementação real  

---

## Banca de Especialistas

| # | Especialista | Foco | Nota Global |
|---|---|---|---|
| 1 | **Mirela Costa** — UX Researcher, 8 anos em produto emocional B2C | Fluxos, friction points, arquitetura de informação | **5.5 / 10** |
| 2 | **Rafael Sena** — Senior UI Designer, especialista em sistemas de design | Consistência visual, tokens, componentes | **4.0 / 10** |
| 3 | **Ana Drummond** — Design Emocional, ex-Faber-Castell + Nubank | Curva emocional, momentos de cinema, identidade | **6.5 / 10** |

---

## Scorecard Geral

| Dimensão | Nota | Justificativa |
|---|---|---|
| Arquitetura de Fluxo (criador) | 7/10 | Wizard linear bem construído; recovery de rascunho funcional |
| Arquitetura de Fluxo (destinatário) | 1/10 | Experiência inteira retorna `null` — produto bloqueado |
| Consistência do Sistema de Design | 3/10 | DESIGN.md vs globals.css são sistemas opostos |
| Qualidade de Componentes | 6/10 | Wizard steps bem implementados; experiência é stub |
| Acessibilidade | 5/10 | TypewriterText respeita `prefers-reduced-motion`; wizard não |
| Carga Emocional / Storytelling | 6/10 | Conceito forte; execução na experiência inexistente |
| **MÉDIA** | **4.7 / 10** | Bloqueador crítico: produto principal não renderiza |

---

## Divergências do Sistema de Design

> **Achado estrutural:** DESIGN.md e `globals.css` descrevem sistemas visuais opostos e incompatíveis. Não há documentação explicando se coexistem (wizard claro, experiência escura) ou se um substitui o outro.

| Token | DESIGN.md (intenção) | globals.css (implementação) | Impacto |
|---|---|---|---|
| Background | `#F7F1E8` Creme Papel | `#0D0510` roxo-preto | CRÍTICO |
| Surface | `#FFFFFF` | `#1A0D1A` escuro | CRÍTICO |
| Primary | `#F4C9D2` Rosa Blush | `#FF3D7F` rosa neon | CRÍTICO |
| Texto | `#2D2025` (implícito) | `#FFE4EF` rosa claro | CRÍTICO |
| Filosofia | Light, quente, papel | Dark, glass-morphism, neon | CRÍTICO |
| Glow/Shadow | Não especificado | `rgba(255,61,127,0.35)` | Alto |
| Border-radius | `rounded-full` primários | `rounded-xl` seleções, `rounded-full` primários | Médio |
| Typewriter cursor | `#E8A8B8` (primary-dark) | `bg-pink-400` (Tailwind hardcoded) | Baixo |
| Font sans padrão | Poppins | Geist (Next.js default) | Médio |
| Ori avatar | PNG ilustrado | emoji ✨ placeholder | Alto |

### Hipótese de coexistência
O wizard (`/criar`) usa `--wiz-*` CSS vars com paleta quente (rosa blush, creme, ameixa) — próximo ao DESIGN.md.  
A experiência e o dashboard usam `--color-*` vars do `globals.css` com o tema dark.  
Essa separação nunca foi documentada formalmente.

---

## Mapa de Momentos Emocionais

| Momento | Tela/Step | Intensidade emocional | Status |
|---|---|---|---|
| Boas-vindas do Ori | Wizard Step 0 — Abertura | Média | 🟢 Implementado |
| Revelação do propósito | Wizard Step 1 — Momento | Alta — "vai ser inesquecível" | 🟢 Implementado |
| História do casal | Wizard Step 2 — História | Muito alta | 🟢 Implementado |
| Escolha do universo | Wizard Step 3 — Universo | Alta — identidade do presente | 🟢 Implementado |
| Construção: cartas, fotos, playlist | Wizard Step 4 — Construção | Alta — materialização | 🟢 Implementado |
| Ativação de extras | Wizard Step 5 — Expansões | Média | 🟢 Implementado |
| Decisão de plano | Wizard Step 6 — Plano | Baixa — transacional | 🟢 Implementado |
| Pagamento e finalização | Wizard Step 7 — Checkout | Tensão → alívio | 🟡 Em testes |
| **Abertura da surpresa** | `/p/[slug]` — desbloqueio | **Máxima** | 🔴 **return null** |
| **Primeira tela da experiência** | Tela 1 — Abertura | **Máxima** | 🔴 **return null** |
| Carta do criador | Tela 2 — Carta | Muito alta | 🔴 Não existe |
| Galeria de fotos | Tela 3 — Galeria | Alta | 🔴 Não existe |
| Playlist comentada | Tela 4 — Playlist | Alta | 🔴 Não existe |
| Memórias flip-cards | Tela 5 — FlipCards | Alta | 🔴 Não existe |
| Linha do tempo | Tela 6 — LinhaTempo | Alta | 🔴 Não existe |
| Conquistas do casal | Tela 7 — Conquistas | Média-Alta | 🔴 Não existe |
| Contador de tempo juntos | Tela 8 — Contador | Alta | 🔴 Não existe |
| Compatibilidade (condicional) | Tela 9 — ModoDestino | Média | 🔴 Não existe |
| Mapa estelar (condicional) | Tela 10 — MapaEstrelas | Alta | 🔴 Não existe |
| Mini-game do Ori (condicional) | Tela 11 — Jogo | Média | 🔴 Não existe |
| Carta final | Tela 12 — CartaFinal | Muito alta | 🔴 Não existe |
| Proposta sim/não (condicional) | Tela 13 — Proposta | **Máxima** | 🔴 Não existe |
| Tela de fim | Tela 14 — Fim | Alta — catarse | 🔴 Não existe |

**Conclusão do mapa:** 8 de 22 momentos estão implementados. Os 14 momentos de maior intensidade emocional — todo o lado do destinatário — não existem. O produto entrega a promessa ao criador mas falha completamente na entrega ao destinatário.

---

## Parecer 1 — UX Researcher: Mirela Costa

### Nota: 5.5 / 10

### Achados Positivos

**1. Wizard com fluxo de conversação inteligente.**  
O padrão chat (Ori fala → usuário escolhe → Ori reage) é adequado para o contexto emocional. A progressão linear Steps 0→7 reduz carga cognitiva. `StepMomento` auto-avança após a seleção do subtipo com delay de 1,2s — elimina um clique desnecessário.

**2. Persistência de estado robusta.**  
`chat_estado` persiste mensagens individuais do Ori por step — ao voltar e avançar, o usuário vê a mesma conversa, não uma nova. localStorage + autosave por etapa previne perda de dados.

**3. Validação de hash no lado servidor.**  
`/p/[slug]/page.tsx` valida o padrão `[a-z0-9]{12}` antes de qualquer query no banco. `notFound()` para hashes inválidos. Correto.

### Achados Negativos

**1. BLOQUEADOR CRÍTICO: produto do destinatário não existe.**  
`TelaDesbloqueioPage` retorna `null`. `TemplateRouter` retorna `null`. O destinatário que recebe o link, abre a URL e digita o código de desbloqueio chega a uma tela completamente branca. Do ponto de vista de UX, o produto não está entregável.

```tsx
// app/p/[slug]/_components/TelaDesbloqueioPage.tsx
export default function TelaDesbloqueioPage(_props: { linkHash: string; teaser?: unknown }) {
  return null  // ← bloqueador crítico
}
```

**2. Zero feedback pós-checkout.**  
Após o pagamento via PagBank, não há tela de confirmação, loading de geração por IA, ou indicação de prazo. O usuário completa o pagamento e… nada. Nenhum estado de transição documentado ou implementado.

**3. Experiência de /experiencia/preview sem autenticação.**  
A rota `/experiencia/preview` existe sem auth guard (mencionada em AUDITORIA.md). Isso expõe dados de preview para qualquer visitante — friction point de segurança que também é UX risk (dados incorretos podem confundir).

**4. Rate limiting ausente no unlock.**  
`/api/presente/unlock` não tem rate limiting documentado (`rateLimit.ts` existe mas não está mapeado para esse endpoint). Um destinatário com link pode tentar códigos por força bruta.

**5. Recuperação de rascunho só via localStorage.**  
Se o criador muda de dispositivo ou limpa o cache, perde o rascunho. O banco existe e o `id` do presente é salvo após Step 2 — recuperar do Supabase é trivial mas não implementado.

### Recomendações

- Priorizar `TelaDesbloqueioPage` e ao menos `Tela01Abertura` antes de qualquer release.
- Implementar tela de "gerando seu presente…" com progresso após checkout.
- Aplicar rate limiting em `/api/presente/unlock` (50 tentativas/hora por IP).
- Adicionar recuperação de rascunho do Supabase no início do wizard.

---

## Parecer 2 — UI Designer: Rafael Sena

### Nota: 4.0 / 10

### Achados Positivos

**1. Separação de temas por namespace de CSS vars.**  
`--wiz-*` para o wizard e `--color-*` para a experiência é uma separação válida. O wizard tem paleta warm (ameixa, rosa blush, creme) coerente com o mood de criação.

**2. Tipografia expressiva bem declarada em DESIGN.md.**  
Stack Playfair Display + Poppins + Dancing Script cobre os três registros: emocional, funcional e acento. A hierarquia é clara.

**3. Border-radius consistente dentro de contextos.**  
Botões de ação primária usam `rounded-full` ✅. Cards de seleção usam `rounded-xl` com consistência dentro do wizard.

**4. Tailwind + CSS vars compostos corretamente.**  
`tailwind.config.ts` usa `var(--color-primary)` como valor dos tokens de cor — troca de tema em tempo de execução é suportada.

### Achados Negativos

**1. DESIGN.md e globals.css são sistemas opostos — sem documentação da escolha.**  
DESIGN.md proíbe explicitamente fundos escuros (`"NUNCA use fundo escuro"`). `globals.css` usa `#0D0510`. Isso não é divergência de detalhe — são filosofias de design opostas:

```css
/* globals.css — sistema implementado */
--color-bg: #0D0510;        /* "Crimson Night" — escuro */
--color-primary: #FF3D7F;   /* rosa neon, não Rosa Blush */

/* DESIGN.md — sistema documentado */
background: #F7F1E8;        /* Creme Papel — claro */
primary: #F4C9D2;           /* Rosa Blush — delicado */
```

Não há comentário, nota ou decisão documentada explicando por que o implementado contradiz o especificado.

**2. Cursor do TypewriterText usa Tailwind hardcoded, não token.**  
```tsx
// components/shared/TypewriterText.tsx
<span className="bg-pink-400 animate-pulse" />
```
`bg-pink-400` é `#f472b6` — diferente de `#E8A8B8` (primary-dark do DESIGN.md) e de `#FF3D7F` (primary do globals.css). É uma terceira cor não documentada em nenhum sistema.

**3. Ori avatar é emoji ✨ — sem PNG final.**  
`OriPanel.tsx` linha 1 mostra `✨` como placeholder. O sistema de universos tem campo `ori` para o avatar por universo — o asset não existe. Apresentações com emoji em lugar de ilustração reduzem percepção de qualidade premium.

**4. `font-sans` configurado como Geist — não está no brand stack.**  
Next.js injeta Geist como `font-sans` padrão. DESIGN.md especifica Poppins para corpo/UI. Qualquer texto que herde `font-sans` sem override usa Geist — diferente da intenção.

**5. Shadows escuras em sistema que deveria ser claro (DESIGN.md).**  
```ts
// tailwind.config.ts
'glass-shadow': '0 8px 32px rgba(0,0,0,0.4)'
```
`rgba(0,0,0,0.4)` é shadow agressivo de design escuro. Em paleta creme clara, sombras devem ser `rgba(75,28,50,0.12)` (ameixa com alpha baixo).

### Recomendações

- Documentar formalmente a coexistência dos dois temas (wizard light / experiência dark) — ou unificar.
- Substituir `bg-pink-400` por `var(--color-primary-dark)` ou `var(--wiz-rose-light)` no TypewriterText.
- Configurar `font-sans: Poppins` em `tailwind.config.ts` e remover Geist ou movê-lo para `font-mono`.
- Ajustar `glass-shadow` para versão quente quando o tema wizard estiver ativo.
- Criar design token explícito para o cursor do typewriter em `lib/brand.ts`.

---

## Parecer 3 — Design Emocional: Ana Drummond

### Nota: 6.5 / 10

### Achados Positivos

**1. Conceito do Ori como guia emocional é genuinamente diferenciado.**  
A maioria dos produtos SaaS usa stepper numérico. O AmOri usa uma personagem com reações, digitação, delays intencionais e mensagens personalizadas por contexto. `StepMomento` demonstra isso bem:

```tsx
function oriReacaoMomento(tipo: MomentoTipo | ''): string {
  switch (tipo) {
    case 'pedido_especial': return 'Entendi… então isso aqui precisa ser inesquecível.'
    case 'comemorar_data':  return 'Agora quero entender qual capítulo da história...'
  }
}
```

O delay de 500ms antes da reação do Ori simula presença real. Isso é storytelling de produto.

**2. 12 universos com paleta, microcopys, frases e jogo por universo.**  
A arquitetura de universos (`lib/universos/index.ts`) é correta: cada universo é uma skin completa com vocabulário próprio. O contrato `ConfigUniverso` (paleta, microcopys, frases, ori, jogo) é a base certa para as 14 telas.

**3. TypewriterText respeita `prefers-reduced-motion`.**  
```tsx
// components/shared/TypewriterText.tsx
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
```
Quando ativado, exibe o texto completo sem animação. Decisão correta — animação de texto é especialmente sensível para usuários com vestibular disorders.

**4. Auto-avanço após seleção completa.**  
`StepMomento` avança automaticamente 1,2s após o usuário completar a escolha. Elimina o botão "Próximo" no momento mais fluido do fluxo — reduz ruptura emocional. Delay correto: suficiente para o usuário ler a reação do Ori.

**5. Vocabulário emocional consistente.**  
"Universo", "presente", "carta", "galeria" — o produto não usa jargão técnico. "Criar" em vez de "configurar". "Enviar" em vez de "submeter". A linguagem está certa.

### Achados Negativos

**1. RUPTURA EMOCIONAL MÁXIMA: o momento de maior intensidade retorna nada.**  
O destinatário recebe um link. Cria coragem para abrir. Digita o código de acesso. E a tela fica branca. Não há fallback, mensagem de erro, nem loading. Do ponto de vista emocional, é o equivalente a um presente sem conteúdo dentro da caixa.

```tsx
// Tela que o destinatário vê ao abrir o link:
export default function TelaDesbloqueioPage(_props) {
  return null  // blank screen
}
```

**2. Transições do wizard não verificam `prefers-reduced-motion`.**  
`app/criar/page.tsx` usa `AnimatePresence mode="wait"` para troca de steps. Não há `useReducedMotion()` antes de aplicar as transições. TypewriterText respeita a preferência; o shell não — inconsistência de acessibilidade.

**3. O tema dark pode estar correto emocionalmente para a experiência — mas nunca foi declarado.**  
"Crimson Night" (`#0D0510` + `#FF3D7F`) cria tensão, mistério, cinema. Pode ser a escolha certa para `/p/[slug]` — o destinatário recebe no escuro, como abrir uma caixa em uma sala iluminada por velas. Mas essa decisão jamais foi documentada. Sem intenção declarada, é ambiguidade, não direção criativa.

**4. Sem ritmo sonoro ou háptico.**  
O produto é sobre presentes emocionais mas não usa nenhuma camada de som (opcional, com controle do usuário) ou feedback háptico no mobile. Concorrentes de referência (Zola, Kudoboard) usam sons discretos em momentos-chave. Para um produto de intensidade emocional alta, é uma oportunidade perdida.

**5. Ori emociona na criação mas desaparece na experiência.**  
Durante o wizard, o Ori é presença constante. Nas 14 telas da experiência (quando implementadas), o Ori aparece apenas na Tela 1. A personagem que cria o vínculo emocional some no momento mais importante. Uma presença sutil do Ori nas telas (como narrador silencioso, cursor, ou transição) manteria o fio emocional.

### Recomendações

- Implementar `TelaDesbloqueioPage` com cinematismo: fade-in lento, nome do destinatário como elemento central, campo de código discreto.
- Adicionar `useReducedMotion()` no `AnimatePresence` do `app/criar/page.tsx`.
- Documentar formalmente a coexistência dos temas (wizard quente / experiência escura) como escolha intencional.
- Planejar presença do Ori como elemento de transição entre as 14 telas — não precisa ser visível, pode ser a curva de easing.
- Avaliar adição de sons opcionais para momentos de alta intensidade (abertura, Tela 12 CartaFinal, Tela 13 Proposta).

---

## Top 5 Ações Prioritárias

| Prioridade | Ação | Impacto | Esforço |
|---|---|---|---|
| **P0** | Implementar `TelaDesbloqueioPage` com UI funcional + call para `/api/presente/unlock` | Produto bloqueado → entregável | Médio |
| **P0** | Implementar `TemplateRouter` + ao menos `Tela01Abertura` e `Tela14Fim` por universo | Experiência mínima viável | Alto |
| **P1** | Documentar formalmente a coexistência dos temas (wizard light / experiência dark) em `DESIGN.md` | Elimina ambiguidade arquitetural | Baixo |
| **P1** | Adicionar `useReducedMotion()` no `AnimatePresence` do wizard (`app/criar/page.tsx`) | Acessibilidade + consistência com TypewriterText | Baixo |
| **P2** | Substituir emoji Ori por PNG por universo + corrigir cursor TypewriterText para token | Percepção de qualidade premium | Médio |

---

## Conclusão da Banca

O AmOri tem **fundação conceitual e arquitetural sólida**: o fluxo do wizard é bem pensado, o Ori como personagem é diferenciado, os 12 universos são escaláveis e o pipeline de dados está certo. O problema é que **o produto está na metade**: a jornada do criador existe; a jornada do destinatário não.

Qualquer release com o produto atual entregaria a um destinatário real uma **tela em branco** — o pior desfecho emocional possível para um produto de presentes digitais.

A divergência DESIGN.md/globals.css precisa de resolução ou documentação formal antes que novos componentes sejam criados, para que toda a equipe trabalhe com a mesma intenção visual.

**Score agregado: 4.7 / 10 — não liberável para produção sem P0.**
