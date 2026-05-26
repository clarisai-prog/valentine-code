# Análise Completa — maryinvite.ru
> Mapeamento de templates, tecnologias, animações, ícones e padrões de UX de convites digitais russos para referência de produto AmOri.

---

## 1. Stack Tecnológico

Todo o site é construído sobre **Tilda** — um builder no-code russo (equivalente ao Webflow, mas voltado para o mercado russo/leste-europeu). O CSS e JS são carregados em runtime via bundles do próprio Tilda, por isso não aparecem no HTML estático.

| Tecnologia | Papel no site |
|-----------|--------------|
| **Tilda** | CMS/builder — blocos drag-and-drop, sistema de formulários proprietário |
| **Cloudflare** | CDN global + proteção DDoS |
| **cdnjs** | CDN de bibliotecas JS de terceiros |
| **jQuery 1.10.2** | Manipulação DOM e interatividade |
| **Hammer.js 2.0.8** | Gestos touch (swipe, tap, pinch) — essencial para mobile |
| **Google Font API** | Fontes tipográficas |
| **DDoS-Guard** | Camada extra de segurança (produto russo) |
| **WhatsApp Business Chat** | Chat direto integrado |
| `static.tildacdn.com` | CDN de assets estáticos (SVG, PNG, GIF) |
| `thb.tildacdn.com` | CDN de thumbnails responsivos (`/resize/20x/`) |

### Por que CSS não é extraível via scraping

O Tilda não embute estilos no HTML. Toda a paleta de cores, tipografia e layout são injetados via `tilda.js` em runtime. Para extrair valores exatos de cores e fontes é necessário usar DevTools no browser (F12 → aba Styles → inspecionar elemento).

---

## 2. Templates Mapeados — Visão Geral

| Template | Conceito Visual | Destaque Técnico |
|----------|----------------|-----------------|
| `/book` | Livro físico interativo | Flip de página (arrastar canto) |
| `/timeless_classic` | Clássico atemporal | Design sóbrio, serifado |
| `/story` | Narrativa do casal | Scroll-to-reveal |
| `/thread` | Timeline elegante | Cronograma com horários |
| `/thread2` | Timeline 2.0 | Blocos cronológicos animados |
| `/fairytale` | Conto de fadas russo | GIF animado, elementos folclóricos |
| `/sea` | Mar / ondas | SVG ondulante + toggle música |
| `/peonies` | Floral / peônias | Molduras ovais + Google Sheets |
| `/blackwhite` | Preto e branco minimalista | Esquema monocromático puro |
| `/warm_memories` | Memórias quentes | Galeria de fotos + toggle música |
| `/angels` | Romântico celestial | Coração clicável + música ambiente |
| `/journey` | Narrativa de viagem | Scroll story progressivo |
| `/youreceivedletter2` | Carta / envelope | Envelope animado (clique para abrir) |
| `/valentinesday` | Dia dos Namorados | "YOU WON / MY HEART" headline |

---

## 3. Mapeamento Detalhado por Template

### `/book` — O Livro
- **Conceito**: Simula um livro físico com páginas que viram
- **Animação principal**: Flip de página ao arrastar o canto (`ПОТЯНИТЕ ЗА УГОЛОК СТРАНИЦЫ` = "puxe o canto da página")
- **Outros efeitos**: Animação de texto com opção de desativar (`Анимацию текста можно отключить`)
- **Música**: Configuração automática disponível
- **Estrutura de seções**:
  1. Capa — nomes + "Издательство «Любовь» Москва, 2025" (Editora Amor, Moscou)
  2. Convite poético
  3. Detalhes práticos (local, horário, dress code)
  4. Guia de presentes (livros em vez de flores)
  5. Formulário RSVP
- **Ícones identificados**: `photo.svg` ×8, `16_00.svg`, `16_45.svg`, `18_00.svg`, `23_00.svg`, `Pastel.svg`, `colors.svg`, `Group_1321314719.svg`, `Group_1321314710.svg`
- **Paleta de cores**: Pastel — referenciada em `Pastel.svg` e `colors.svg`

---

### `/timeless_classic` — Clássico Atemporal
- **Conceito**: Convite tradicional elegante
- **Data do evento**: 22/02/23
- **Integrações**: Mapa Yandex, Telegram, WhatsApp, Google Sheets
- **Estrutura de seções**:
  1. Abertura com nomes dos noivos
  2. Mensagem de boas-vindas
  3. Local com mapa
  4. Cronograma do dia
  5. Dress code
  6. Presentes
  7. Contato do organizador
  8. Formulário RSVP
- **Ícones identificados**: `_.svg` ×2, PNGs genéricos do CDN
- **Paleta de cores**: Neutros e brancos — design sóbrio

---

### `/story` — A História
- **Conceito**: Narrativa cronológica do casal
- **Animação principal**: `"Листайте вниз для открытия приглашения"` = scroll para baixo para abrir o convite
- **Interatividade**: Scroll-to-reveal progressivo
- **Ícones identificados**: `photo.svg`, `Group_396.png`, `love.png`, `27_.svg`, `Group_220.svg`, `-.svg`
- **Paleta de cores**: Tons pastéis e neutros

---

### `/thread` — Timeline Elegante
- **Conceito**: Linha do tempo do dia do casamento
- **Horários na timeline**: 12h, 14h, 21h (cada com ícone SVG dedicado)
- **Elementos adicionais**: Countdown regressivo, FAQ
- **Ícones identificados**: `28092023.svg`, `_.svg` ×múltiplos, `CTYNZHMRHFCYSQ.svg`, `Group_208.png`
- **Paleta de cores**: Elegante, tons neutros

---

### `/thread2` — Timeline 2.0
- **Conceito**: Versão evoluída do thread, narrativa "Связаны 2.0" (Conectados 2.0)
- **Horários na timeline**: 16:30, 17:00, 18:00, 23:00
- **Dress code**: Paleta quente — bege/creme base, rosa/coral, acentos dourados
- **Ícones identificados**: `photo_2025-07-10_13-.svg`, `Group_232.png` ×múltiplos, `Vector_106.svg`, `Group_14.svg`, `CTYNZHMRHFCYSQ.svg`, `Group_2333.png`
- **Formulário**: 6 campos — presença, nome, horário preferido, bebidas, restrições alimentares, necessidade de transporte

---

### `/fairytale` — Conto de Fadas
- **Conceito**: Estética folclórica russa — bordô, rosa, bege, verde musgo
- **Animação principal**: GIF animado (`_1.gif`) — único GIF entre todos os templates
- **Elementos folclóricos**: Portas antigas, molduras florais, ornamentos tradicionais
- **Paleta de cores declarada no texto**: Bordô, rosa, bege, verde, verde-grama (para damas); marrom, bege, verde-grama (para cavalheiros)
- **Ícones identificados**: `window-door-in-old-s.svg`, `photo.svg`, `photo.png`, `_1.gif`, `Frame_1618872312.svg`, `Group_1321314498_2.png`, `Group__1.png`
- **Integrações**: Yandex Maps, Telegram, WhatsApp

---

### `/sea` — O Mar
- **Conceito**: Tema marítimo, ondas suaves
- **Animações**: SVG ondulante com animação de onda (`wave_ifzn0h.png`, `wave_ifzn0h2.png`)
- **Toggle de música**: Ícones `music.svg` e `music_no.svg` para ligar/desligar
- **Menu de navegação**: Links âncora flutuantes (`#rec711360486`)
- **Countdown**: Contador regressivo até o evento
- **Ícones identificados**: `music.svg`, `music_no.svg`, `blue_love.svg`, `wave_ifzn0h.png`, `wave_ifzn0h2.png`, `photo.png`
- **Formulário**: Campos para presença, nome, horário preferido, bebidas, restrições alimentares, transporte

---

### `/peonies` — Peônias
- **Conceito**: Floral delicado, peônias brancas
- **Interatividade especial**: Elemento `"нажми на меня"` = "clique em mim"
- **Integração Google Sheets**: Formulário salva diretamente na planilha `1nXDLYif1XScbt__45oCtfzVdcYNUE4Zlx8QwfveR2jI`
- **Elementos gráficos**: Molduras ovais em camadas, composições geométricas, anéis, pomba branca, envelope
- **Ícones identificados**: `208374441_10873824_1.png` (flores), `wedding-rings-in-a-b.png`, `flying-white-dove_1.png`, `envelope-with-letter.png`, `Group_1321314828.png` até `Group_1321314835.svg`, `Mask_*.png` ×múltiplos
- **Paleta de cores**: Brancos, marfim, tons naturais com elementos em verde e terrosos

---

### `/blackwhite` — Preto e Branco
- **Conceito**: Minimalismo monocromático — tema "ЧБ стиль" (estilo P&B)
- **Paleta**: Preto, branco, cinza — sem cores accent
- **Integração de mapa**: Yandex Maps
- **Ícones identificados**: `April.svg`, `07042025.svg`, `wedding.svg`, `photo.svg`, `Frame_71.svg`, `Frame_70.svg`, `Group_2645.svg`, `Group_2648.svg`, `location.svg`, `Love_forever.svg` ×2, `photo.png`

---

### `/warm_memories` — Memórias Quentes
- **Conceito**: Galeria de fotos com clima nostálgico
- **Toggle de música**: `music.svg` / `music_no.svg`
- **Galeria**: Sequência de fotos com transições suaves, numeradas com `1_.png`, `2_.png`, `3_.png`
- **Ícones identificados**: `music.svg`, `music_no.svg`, `photo.svg` ×3, `1_.png`, `2_.png`, `3_.png`, `Mask_group.png`
- **Paleta de cores**: Tons pastel sofisticados, warm tones

---

### `/angels` — Anjos
- **Conceito**: Romântico celestial, asas, corações
- **Interatividade especial**: `"нажмите на сердце"` = "clique no coração" — animação interativa
- **Música ambiente**: `"Для полного погружения включите музыку"` = "para imersão total, ative a música"
- **Parallax**: Multi-camadas de SVGs e PNGs em profundidades diferentes
- **Horários na timeline**: 12:00, 14:00, 18:00
- **Ícones identificados**: `Group_1321315000.svg`, `photo.svg`, `__.svg`

---

### `/journey` — A Jornada
- **Conceito**: Narrativa de viagem do casal
- **Local**: Crystal Garden, Moscou
- **Interatividade**: Envelope clicável no início (`"нажми на конверт"`)
- **Elementos temáticos**: Casal, champanhe, bolo, paleta pastel
- **Deadline RSVP**: 15/03/2026
- **Ícones identificados**: `Group_1321314590.svg`, `Group_1321314591.png`, `2.svg` ×múltiplos, `bvtyf1.svg`, `lfnff.svg`, `cj.svg`
- **Paleta de cores**: Pastéis — branco, bege, rosa/coral, azuis pastel, acentos dourados

---

### `/youreceivedletter2` — Você Recebeu uma Carta
- **Conceito**: Carta lacrada com selo de cera — abertura cinematográfica
- **Animação principal**: Envelope com abertura ao clique (`"нажми на конверт"` = "clique no envelope")
- **Visual**: Fundo marrom escuro, texto em branco/creme, lacre de cera dourado
- **Paleta de cores**: Marrom escuro `#3d1f0f` aprox., dourado/bronze, creme
- **Seções temáticas**: Dança, doces, encerramento — cada com ícone SVG
- **Ícones identificados**: `Group_313_1.png` (envelope), `Group_318.svg` a `Group_365.svg`, `I_love_you.svg`, `Vector.svg`, `Vector_109.svg`, `Objects.svg`, `dsrk.png`
- **Fontes**: Script cursivo para texto principal

---

### `/valentinesday` — Dia dos Namorados
- **Conceito**: Valentine's Day dedicado
- **Headline principal**: `"YOU WON / MY HEART"`
- **Mapa**: 2GIS (diferente dos outros que usam Yandex)
- **Paleta sugerida**: Vermelho, rosa, branco — tons românticos
- **Ícones identificados**: `Mask_group-1.png`, `Mask_group-2.png`, `Mask_group.png`, `close.png`, `1.svg`, `2.svg`, `photo.svg`, `Group_274.svg`, `IMG_9075.PNG`, `IMG_4357.PNG`, `CTHLWT.png`

---

## 4. Padrões de UI Recorrentes

### Estrutura Universal (todos os templates)

```
[1] Hero / Abertura
    └── Nomes dos noivos + data + elemento interativo (envelope, livro, coração)

[2] Mensagem poética
    └── Citação ou narrativa do casal

[3] Localização
    └── Nome do local + mapa (Yandex ou 2GIS)

[4] Cronograma do dia
    └── Timeline com horários e ícones SVG

[5] Dress code
    └── Paleta de cores visual + instrução textual

[6] Presentes
    └── Sugestões alternativas (adega, contribuição financeira)

[7] Formulário RSVP
    └── Campos padrão (ver seção 5)

[8] Contatos
    └── Botões Telegram + WhatsApp

[9] FAQ
    └── Perguntas frequentes

[10] Rodapé
     └── Link para catálogo de outros templates
```

---

## 5. Formulário RSVP — Campos Padrão

Todos os templates usam variações do mesmo formulário:

| Campo | Tipo | Obrigatório |
|-------|------|------------|
| Confirmação de presença | Radio (Sim / Não / Talvez) | ✅ |
| Nome e sobrenome | Text input | ✅ |
| Número de acompanhantes | Number / Select | ✗ |
| Horário preferido de chegada | Select / Radio | ✗ |
| Preferências de bebidas | Checkbox múltiplo | ✗ |
| Restrições alimentares | Checkbox / Text | ✗ |
| Necessidade de transporte | Radio (Sim / Não) | ✗ |

**Opções de bebidas padronizadas**:
- Vinho branco
- Vinho tinto
- Champanhe
- Destilados
- Não-alcoólicos

**Backend dos formulários**: Tilda Forms (proprietário) ou Google Sheets direto.

---

## 6. Ícones Recorrentes — Biblioteca Implícita

| Ícone / Asset | Templates | Função |
|--------------|-----------|--------|
| `photo.svg` | todos | Placeholder visual / decorativo genérico |
| `music.svg` + `music_no.svg` | `/sea`, `/warm_memories` | Toggle de música on/off |
| `_.svg` / `-.svg` | maioria | Separador decorativo entre seções |
| `Mask_group*.png` | `/peonies`, `/valentinesday` | Moldura / frame decorativo |
| `love.png` / `I_love_you.svg` | `/story`, `/youreceivedletter2` | Elemento de coração / amor |
| `location.svg` / `blue_love.svg` | `/blackwhite`, `/sea` | Indicador de localização |
| `wedding.svg` / `wedding-rings*.png` | `/blackwhite`, `/peonies` | Alianças de casamento |
| `envelope-with-letter.png` | `/peonies` | Envelope decorativo |
| `wave_*.png` | `/sea` | Ondas animadas |
| `flying-white-dove_1.png` | `/peonies` | Pomba branca (símbolo de paz/amor) |
| `_1.gif` | `/fairytale` | Único GIF animado — elemento folclórico |
| `close.png` | `/valentinesday` | Botão fechar / X |
| `Love_forever.svg` ×2 | `/blackwhite` | Tipografia decorativa |
| `28092023.svg` | `/thread` | Data do casamento como SVG tipográfico |
| `07042025.svg` | `/blackwhite` | Data como SVG tipográfico |

---

## 7. Animações e Efeitos — Classificação por Complexidade

### Alta complexidade
| Efeito | Template | Descrição |
|--------|----------|-----------|
| **Flip de página** | `/book` | Arrastar canto → vira página como livro físico. Implementado com JS customizado do Tilda |
| **Envelope animado** | `/youreceivedletter2`, `/journey` | Clicar no envelope → abertura animada com lacre |

### Média complexidade
| Efeito | Template | Descrição |
|--------|----------|-----------|
| **Coração clicável** | `/angels` | Elemento SVG interativo com animação ao clique |
| **SVG ondulante** | `/sea` | Animação CSS/JS de onda contínua |
| **Animação de texto** | `/book` | Transições tipográficas dinâmicas (desativável) |
| **Parallax multi-camada** | `/angels`, `/journey` | SVGs em profundidades diferentes ao scroll |

### Baixa complexidade
| Efeito | Template | Descrição |
|--------|----------|-----------|
| **Scroll-to-reveal** | `/story`, `/journey` | Conteúdo aparece conforme scroll |
| **Toggle música** | `/sea`, `/warm_memories`, `/angels` | SVG troca entre `music.svg`/`music_no.svg` |
| **Countdown regressivo** | `/sea`, `/thread` | Timer até data do evento |
| **GIF animado** | `/fairytale` | Elemento estático animado por GIF |

---

## 8. Paletas de Cores Identificadas por Template

> Nota: Valores hex exatos não estão no HTML. As paletas abaixo são inferidas do conteúdo textual, nomes de assets e descrições visuais.

| Template | Tons Principais | Accent | Estilo |
|----------|----------------|--------|--------|
| `/book` | Creme, bege claro | Pastel suave | Editorial |
| `/youreceivedletter2` | Marrom escuro (~#3d1f0f), creme | Dourado/bronze | Cinematográfico |
| `/blackwhite` | Preto, branco, cinza | Nenhum | Minimalista |
| `/fairytale` | Bordô, rosa, bege | Verde musgo | Folclórico |
| `/sea` | Azul pastel, branco | Coral suave | Marítimo |
| `/thread2` | Bege/creme | Rosa/coral, dourado | Sofisticado |
| `/angels` | Branco, off-white | Rosa celestial | Etéreo |
| `/journey` | Branco, bege | Rosa, azul pastel, dourado | Moderno pastel |
| `/valentinesday` | Branco | Vermelho, rosa | Romântico clássico |
| `/peonies` | Marfim, branco | Verde natural, terroso | Floral natural |

---

## 9. CDN e Estrutura de Assets

Todos os assets seguem o padrão:

```
# Asset estático
https://static.tildacdn.com/tild[HASH-HEX]/[nome-do-arquivo].[ext]

# Thumbnail responsivo
https://thb.tildacdn.com/tild[HASH-HEX]/-/resize/20x/[nome-do-arquivo].[ext]
```

**Formatos usados**:
- `.svg` — ícones, ilustrações, decorações, datas tipográficas
- `.png` — fotos, masks, elementos decorativos complexos
- `.gif` — animações simples (apenas `/fairytale`)
- **Sem** `.webp`, `.avif` ou formatos modernos

---

## 10. Oportunidades para o AmOri

Com base na análise desses 14 templates, as features mais impactantes que poderiam ser implementadas:

| Feature | Dificuldade | Impacto Visual | Prioridade |
|---------|-------------|----------------|-----------|
| Envelope com abertura animada | Média | ⭐⭐⭐⭐⭐ | Alta |
| Toggle de música de fundo | Baixa | ⭐⭐⭐⭐ | Alta |
| Scroll-to-reveal por seção | Baixa | ⭐⭐⭐⭐ | Alta |
| Countdown até data especial | Baixa | ⭐⭐⭐⭐ | Média |
| Flip de livro interativo | Alta | ⭐⭐⭐⭐⭐ | Baixa |
| SVG ondulante animado | Baixa | ⭐⭐⭐ | Média |
| Parallax multi-camada | Média | ⭐⭐⭐⭐ | Média |
| Coração clicável com efeito | Baixa | ⭐⭐⭐ | Média |
| GIF decorativo | Baixa | ⭐⭐ | Baixa |

### Diferenças chave AmOri vs maryinvite.ru

| Aspecto | maryinvite.ru | AmOri |
|---------|--------------|-------|
| Tech | Tilda (no-code) | Next.js 15 + React 19 |
| Customização | Limitada a blocos Tilda | Total — qualquer animação possível |
| Performance | Média (jQuery + Tilda bundle) | Alta (RSC, Edge, Vercel) |
| Escala | Templates pré-prontos | Wizard de criação personalizada |
| Mercado | Russo | Brasil |
| Foco | Casamentos | Namorados + múltiplas ocasiões |
| Interatividade | jQuery + Hammer.js | Pode usar GSAP, Framer Motion, CSS |

---

*Análise realizada em 23/05/2026 via scraping HTML + Wappalyzer.*
