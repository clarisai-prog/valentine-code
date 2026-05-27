# Mapa de Universos — Espaço AmOri

> Estado atual: 2026-05-27

---

## Entrega 1 — Mapa do contrato ConfigUniverso

| Campo | Tipo | Usado em algum componente? | Onde é consumido | Relacionado ao entregável final? |
|---|---|---|---|---|
| `id` | `UniversoId` (string literal) | Sim (indireto) | `UNIVERSOS[id]` — lookup em `StepUniverso`, `PreviewVivo`, `TelaAbertura`, `TelaFim`, `TelaDesbloqueioPage` | Não — é chave interna |
| `emoji` | `string` | Sim | `TelaAbertura.tsx:26`, `TelaFim.tsx:27`, `TelaDesbloqueioPage.tsx:75`, `StepUniverso.tsx:291` | Sim — exibido ao destinatário nas telas Abertura, Fim e Desbloqueio |
| `nome` | `string` | Sim | `StepUniverso.tsx:177,213,224` (wizard — exibe nome no card de seleção) | Não — uso interno do criador no wizard; destinatário nunca vê esse campo |
| `paleta.background` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria afetar o background das telas, mas hoje todas usam `var(--color-bg)` do design system global |
| `paleta.textoPrincipal` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria afetar textos, mas hoje usam `var(--color-text)` |
| `paleta.textoSecundario` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria afetar textos secundários, mas hoje usam `var(--color-text-muted)` |
| `paleta.cards` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria afetar cards, mas hoje usam `var(--color-surface)` |
| `paleta.botoes` | `string` | Sim | `PreviewVivo.tsx:49` — usado no wizard de criação para cor do botão de preview | Não — não é consumido no entregável final (`/p/[slug]`); apenas no criador (`/criar`) |
| `paleta.particulas` | `string` | Não | Nenhum componente consome diretamente | Sim* — descrição textual de efeitos visuais; nenhuma tela renderiza partículas hoje |
| `microcopys.contador` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria rotular a Tela08Contador, mas hoje ela usa `getContadorTexto()` de `lib/presente/contador.ts` |
| `microcopys.galeria` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria rotular a Tela03Galeria, mas hoje ela usa texto hardcoded "Nossas memórias" |
| `microcopys.playlist` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria rotular a Tela04Playlist (inexistente hoje) |
| `microcopys.linhaDoTempo` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria rotular a Tela06LinhaTempo (inexistente hoje) |
| `microcopys.flipCards` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria rotular a Tela05FlipCards (inexistente hoje) |
| `microcopys.modoDestino` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria rotular a Tela09ModoDestino (inexistente hoje) |
| `microcopys.conquistas` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria rotular a Tela07Conquistas (inexistente hoje) |
| `ori.aura` | `string` | Não | Nenhum componente consome diretamente | Sim* — descrição visual do Ori; nenhuma tela renderiza o Ori hoje |
| `ori.capa` | `string` | Não | Nenhum componente consome diretamente | Sim* — descrição visual do Ori |
| `ori.segura` | `string` | Não | Nenhum componente consome diretamente | Sim* — descrição visual do Ori |
| `ori.bau` | `string[]` | Não | Nenhum componente consome diretamente | Sim* — descrições de itens no baú do Ori |
| `frases.abertura` | `string` | Sim | `TelaAbertura.tsx:31` — renderizado como `<h1>` principal da tela | Sim — texto central da Tela01Abertura |
| `frases.carta` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria aparecer na Tela02Carta ou Tela12CartaFinal, mas hoje a carta usa `ctx.carta.texto` |
| `frases.jogo` | `string` | Não | Nenhum componente consome diretamente | Sim* — deveria aparecer na Tela11Jogo (inexistente hoje) |
| `frases.telaFinal` | `string` | Sim | `TelaFim.tsx:33` — renderizado como `<h2>` principal da tela | Sim — texto central da Tela14Fim |
| `jogo.personagem` | `string` | Não | Nenhum componente consome diretamente | Sim* — descrição do personagem do jogo; Tela11Jogo inexistente |
| `jogo.cenario` | `string[]` | Não | Nenhum componente consome diretamente | Sim* — descrições de cenários; Tela11Jogo inexistente |
| `jogo.coletaveis` | `string[]` | Não | Nenhum componente consome diretamente | Sim* — descrições de coletáveis; Tela11Jogo inexistente |
| `jogo.obstaculos` | `string[]` | Não | Nenhum componente consome diretamente | Sim* — descrições de obstáculos; Tela11Jogo inexistente |

> **Nota sobre "Sim*"**: o campo existe no contrato e semanticamente pertence ao entregável final, mas nenhuma tela implementada hoje o consome.

---

## Entrega 2 — Estado de cada universo

### ✈️ Viagem & Aventuras

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `✈️` |
| nome | ✅ | `Viagem & Aventuras` |
| paleta.background | ✅ | `#0D2E4C` — hex |
| paleta.textoPrincipal | ✅ | `#F5EDD6` — hex |
| paleta.textoSecundario | ✅ | `#F4C56A` — hex |
| paleta.cards | ✅ | `#1B4F72` — hex |
| paleta.botoes | ✅ | `#2E9E94` — hex |
| paleta.particulas | ✅ | `estrelas e faíscas douradas` — descrição textual |
| microcopys.contador | ✅ | `Rota percorrida juntos` |
| microcopys.galeria | ✅ | `Cartões postais` |
| microcopys.playlist | ✅ | `Trilha da viagem` |
| microcopys.linhaDoTempo | ✅ | `Mapa da nossa jornada` |
| microcopys.flipCards | ✅ | `Postais do coração` |
| microcopys.modoDestino | ✅ | `Destino em comum` |
| microcopys.conquistas | ✅ | `Carimbos de memória` |
| ori.aura | ✅ | `Luz de farol de avião / bússola luminosa` — descrição textual |
| ori.capa | ✅ | `Colete de explorador com bússola pendurada no pescoço` — descrição textual |
| ori.segura | ✅ | `Uma bússola vintage dourada` — descrição textual |
| ori.bau[] | ✅ | 3 itens: `Passaporte carimbado`, `Mapas dobrados`, `Polaroids de viagem` |
| frases.abertura | ✅ | `Apertem os cintos. A história de vocês vai pousar agora.` |
| frases.carta | ✅ | `Essa mensagem viajou pelo tempo e espaço até chegar em você.` |
| frases.jogo | ✅ | `Próxima parada: a memória mais bonita de vocês.` |
| frases.telaFinal | ✅ | `Essa foi só mais uma parada. A jornada de vocês não tem destino final.` |
| jogo.personagem | ✅ | `Ori com mochila de explorador, boné, óculos de sol` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 4 itens |

### 🎬 Histórias

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🎬` |
| nome | ✅ | `Histórias` |
| paleta.background | ✅ | `#2A0808` — hex |
| paleta.textoPrincipal | ✅ | `#FDF8F5` — hex |
| paleta.textoSecundario | ✅ | `#D4AF37` — hex |
| paleta.cards | ✅ | `#4A0E0E` — hex |
| paleta.botoes | ✅ | `#FFD700` — hex |
| paleta.particulas | ✅ | `Pó de ouro / faíscas` — descrição textual |
| microcopys.contador | ✅ | `Duração da nossa história` |
| microcopys.galeria | ✅ | `Cenas de película` |
| microcopys.playlist | ✅ | `Trilha sonora original` |
| microcopys.linhaDoTempo | ✅ | `Roteiro da nossa história` |
| microcopys.flipCards | ✅ | `Cenas secretas` |
| microcopys.modoDestino | ✅ | `Nota da crítica especializada` |
| microcopys.conquistas | ✅ | `Prêmios de bilheteria` |
| ori.aura | ✅ | `Foco de luz de projetor de cinema vindo das costas` — descrição textual |
| ori.capa | ✅ | `Veludo vermelho com detalhes dourados nas bordas` — descrição textual |
| ori.segura | ✅ | `Uma claquete pequena` — descrição textual |
| ori.bau[] | ✅ | 2 itens: `Ingressos de cinema vintage`, `Rolos de película fotográfica` |
| frases.abertura | ✅ | `Prepare a pipoca. O filme de vocês vai começar.` |
| frases.carta | ✅ | `Essa cena não estava no roteiro. Foi escrita só para você.` |
| frases.jogo | ✅ | `Ação! Abra a próxima cena.` |
| frases.telaFinal | ✅ | `O filme de vocês ainda tem muitas continuações pela frente.` |
| jogo.personagem | ✅ | `Ori com capa de diretor, megafone na mão` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 3 itens |

### 🎮 Gamer

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🎮` |
| nome | ✅ | `Gamer` |
| paleta.background | ✅ | `#1A0A2E` — hex |
| paleta.textoPrincipal | ✅ | `#F0F0FF` — hex |
| paleta.textoSecundario | ✅ | `#39FF14` — hex |
| paleta.cards | ✅ | `#2D1B69` — hex |
| paleta.botoes | ✅ | `#0080FF` — hex |
| paleta.particulas | ✅ | `Pixels e partículas neon` — descrição textual |
| microcopys.contador | ✅ | `Tempo de campanha` |
| microcopys.galeria | ✅ | `Cards de conquista` |
| microcopys.playlist | ✅ | `Trilha sonora épica` |
| microcopys.linhaDoTempo | ✅ | `Fases desbloqueadas` |
| microcopys.flipCards | ✅ | `Itens raros` |
| microcopys.modoDestino | ✅ | `Barra de sinergia` |
| microcopys.conquistas | ✅ | `Achievements` |
| ori.aura | ✅ | `Halo de pixels e partículas de XP em volta da cabeça` — descrição textual |
| ori.capa | ✅ | `Armadura leve com LEDs roxos e azuis` — descrição textual |
| ori.segura | ✅ | `Um controle de videogame` — descrição textual |
| ori.bau[] | ✅ | 3 itens: `Itens raros pixelados`, `Poções de amor`, `Troféus 8-bit` |
| frases.abertura | ✅ | `Missão iniciada. Prepare-se para desbloquear o melhor capítulo de vocês.` |
| frases.carta | ✅ | `Item raro encontrado. Leia com cuidado — foi craftado especialmente para você.` |
| frases.jogo | ✅ | `Nível carregado. Mostrem que vocês são a dupla invencível.` |
| frases.telaFinal | ✅ | `Missão cumprida. Mas o jogo de vocês ainda tem muitas fases pela frente.` |
| jogo.personagem | ✅ | `Ori com headset e armadura neon roxo/azul` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 4 itens |

### 🎵 Música

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🎵` |
| nome | ✅ | `Música` |
| paleta.background | ✅ | `#1C1040` — hex |
| paleta.textoPrincipal | ✅ | `#FFFFFF` — hex |
| paleta.textoSecundario | ✅ | `#FFE135` — hex |
| paleta.cards | ✅ | `#2D1B53` — hex |
| paleta.botoes | ✅ | `#FF3D9A` — hex |
| paleta.particulas | ✅ | `Notas musicais flutuantes` — descrição textual |
| microcopys.contador | ✅ | `Beat da nossa história` |
| microcopys.galeria | ✅ | `Capas de álbum` |
| microcopys.playlist | ✅ | `Nossa playlist` |
| microcopys.linhaDoTempo | ✅ | `Faixas da nossa história` |
| microcopys.flipCards | ✅ | `Notas escondidas` |
| microcopys.modoDestino | ✅ | `Harmonia do casal` |
| microcopys.conquistas | ✅ | `Discos desbloqueados` |
| ori.aura | ✅ | `Ondas de som visíveis em cores neon em volta do corpo` — descrição textual |
| ori.capa | ✅ | `Jaqueta de show preta com detalhes dourados e patches de bandas` — descrição textual |
| ori.segura | ✅ | `Um disco de vinil girando suavemente` — descrição textual |
| ori.bau[] | ✅ | 3 itens: `Ingressos de show`, `Discos raros`, `Setlists manuscritos` |
| frases.abertura | ✅ | `Essa playlist foi feita especialmente para você. Aperta o play.` |
| frases.carta | ✅ | `Esse verso foi composto na quietude de quem ama de verdade.` |
| frases.jogo | ✅ | `Próxima faixa: desbloqueie e deixa tocar.` |
| frases.telaFinal | ✅ | `A música de vocês ainda tem muitos compassos para escrever juntos.` |
| jogo.personagem | ✅ | `Ori com fones de ouvido e microfone` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 4 itens |

### 💪 Evolução & Corpo

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `💪` |
| nome | ✅ | `Evolução & Corpo` |
| paleta.background | ✅ | `#111111` — hex |
| paleta.textoPrincipal | ✅ | `#F5F5F5` — hex |
| paleta.textoSecundario | ✅ | `#FF6B2B` — hex |
| paleta.cards | ✅ | `#222222` — hex |
| paleta.botoes | ✅ | `#FF4500` — hex |
| paleta.particulas | ✅ | `Raios e sparks de energia` — descrição textual |
| microcopys.contador | ✅ | `Tempo de evolução` |
| microcopys.galeria | ✅ | `Cards de conquista` |
| microcopys.playlist | ✅ | `Playlist do treino` |
| microcopys.linhaDoTempo | ✅ | `Progresso do casal` |
| microcopys.flipCards | ✅ | `Séries do amor` |
| microcopys.modoDestino | ✅ | `Performance emocional` |
| microcopys.conquistas | ✅ | `Metas batidas` |
| ori.aura | ✅ | `Raios de energia laranja irradiando do corpo` — descrição textual |
| ori.capa | ✅ | `Regata fitness e tênis de corrida` — descrição textual |
| ori.segura | ✅ | `Um halter estilizado em dourado` — descrição textual |
| ori.bau[] | ✅ | 3 itens: `Fitas de campeão`, `Medalhas de corrida`, `Suplementos vintage` |
| frases.abertura | ✅ | `Aquece o coração. O treino mais importante de vocês vai começar.` |
| frases.carta | ✅ | `Isso não é PR de academia. É o PR do amor de vocês.` |
| frases.jogo | ✅ | `Mais uma série. Prove que essa dupla não desiste.` |
| frases.telaFinal | ✅ | `Relacionamento é como treino: fica melhor a cada dia que você aparece.` |
| jogo.personagem | ✅ | `Ori com regata e tênis de corrida, visual atlético` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 4 itens |

### ⚽ Futebol & Torcida

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `⚽` |
| nome | ✅ | `Futebol & Torcida` |
| paleta.background | ✅ | `#0A2E1A` — hex |
| paleta.textoPrincipal | ✅ | `#FFFFFF` — hex |
| paleta.textoSecundario | ✅ | `#FFD700` — hex |
| paleta.cards | ✅ | `#1A4D2E` — hex |
| paleta.botoes | ✅ | `#FFD700` — hex |
| paleta.particulas | ✅ | `Confetes coloridos` — descrição textual |
| microcopys.contador | ✅ | `Placar do nosso tempo` |
| microcopys.galeria | ✅ | `Cards de álbum` |
| microcopys.playlist | ✅ | `Hino do casal` |
| microcopys.linhaDoTempo | ✅ | `Melhores lances` |
| microcopys.flipCards | ✅ | `Cartões de memória` |
| microcopys.modoDestino | ✅ | `Placar da sintonia` |
| microcopys.conquistas | ✅ | `Troféus do time` |
| ori.aura | ✅ | `Holofote de estádio vindo de cima` — descrição textual |
| ori.capa | ✅ | `Camisa de time com número especial (#1) e detalhes dourados` — descrição textual |
| ori.segura | ✅ | `Uma bola de futebol dourada` — descrição textual |
| ori.bau[] | ✅ | 3 itens: `Camisas antigas`, `Ingressos de jogo`, `Bandeirinhas` |
| frases.abertura | ✅ | `O estádio está cheio. E essa partida é só de vocês dois.` |
| frases.carta | ✅ | `Esse bilhete não precisa de ingresso — mas vale mais do que qualquer jogo.` |
| frases.jogo | ✅ | `Pra fazer gol, precisa de parceria. Vocês têm isso de sobra.` |
| frases.telaFinal | ✅ | `Campeonato em andamento. Vocês são a dupla que vai longe.` |
| jogo.personagem | ✅ | `Ori com camisa de futebol e chuteira` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 3 itens |

### 🐾 Pet & Lar

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🐾` |
| nome | ✅ | `Pet & Lar` |
| paleta.background | ✅ | `#3D1F0A` — hex |
| paleta.textoPrincipal | ✅ | `#FEF5E7` — hex |
| paleta.textoSecundario | ✅ | `#E07B3B` — hex |
| paleta.cards | ✅ | `#6B3220` — hex |
| paleta.botoes | ✅ | `#F5A623` — hex |
| paleta.particulas | ✅ | `Patinhas flutuando / corações` — descrição textual |
| microcopys.contador | ✅ | `Tempo de família` |
| microcopys.galeria | ✅ | `Retratos de família` |
| microcopys.playlist | ✅ | `Sons de casa` |
| microcopys.linhaDoTempo | ✅ | `Memórias com patinhas` |
| microcopys.flipCards | ✅ | `Memórias guardadas` |
| microcopys.modoDestino | ✅ | `Família em sintonia` |
| microcopys.conquistas | ✅ | `Memórias da família` |
| ori.aura | ✅ | `Luz suave de lamparina / lareira no fundo` — descrição textual |
| ori.capa | ✅ | `Avental com patinha bordada (referência ao lar)` — descrição textual |
| ori.segura | ✅ | `Uma patinha estilizada dourada` — descrição textual |
| ori.bau[] | ✅ | 3 itens: `Fotos de pet`, `Potes de ração vintage`, `Itens fofos do lar` |
| frases.abertura | ✅ | `Bem-vindo ao lar mais especial do universo. O de vocês.` |
| frases.carta | ✅ | `Esse bilhete tem cheiro de casa e gosto de amor de verdade.` |
| frases.jogo | ✅ | `Cada pata é uma lembrança. Abra a próxima com carinho.` |
| frases.telaFinal | ✅ | `Um lar se faz assim: um dia, uma memória, um latido de cada vez.` |
| jogo.personagem | ✅ | `Ori com coleira estilizada e orelhinhas/cauda do pet do casal` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 4 itens |

### 🔮 Astros & Energia

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🔮` |
| nome | ✅ | `Astros & Energia` |
| paleta.background | ✅ | `#0B0B2D` — hex |
| paleta.textoPrincipal | ✅ | `#C8C0FF` — hex |
| paleta.textoSecundario | ✅ | `#F4C56A` — hex |
| paleta.cards | ✅ | `#1A1050` — hex |
| paleta.botoes | ✅ | `#7C3AED` — hex |
| paleta.particulas | ✅ | `Estrelas, lua crescente, constelações` — descrição textual |
| microcopys.contador | ✅ | `Órbitas completadas` |
| microcopys.galeria | ✅ | `Cartões astrais` |
| microcopys.playlist | ✅ | `Frequências do universo` |
| microcopys.linhaDoTempo | ✅ | `Constelação de marcos` |
| microcopys.flipCards | ✅ | `Cartas celestiais` |
| microcopys.modoDestino | ✅ | `Sintonia astral` |
| microcopys.conquistas | ✅ | `Estrelas conquistadas` |
| ori.aura | ✅ | `Aura cósmica em violeta e dourado, lua crescente ao fundo` — descrição textual |
| ori.capa | ✅ | `Manto estrelado com bordado de constelações` — descrição textual |
| ori.segura | ✅ | `Um mapa astral pequeno enrolado` — descrição textual |
| ori.bau[] | ✅ | 3 itens: `Cartas de tarô`, `Cristais`, `Mapas astrais` |
| frases.abertura | ✅ | `As estrelas guardaram esse momento especialmente para você.` |
| frases.carta | ✅ | `Isso foi escrito antes de vocês se conhecerem. O universo sabia.` |
| frases.jogo | ✅ | `Siga as constelações. Cada estrela é uma memória de vocês.` |
| frases.telaFinal | ✅ | `Certas histórias são escritas no céu. A de vocês é uma delas.` |
| jogo.personagem | ✅ | `Ori com manto estrelado, flutuando entre nebulosas` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 3 itens |
| jogo.obstaculos[] | ✅ | 3 itens |

### 🍥 Anime & Fantasia

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🍥` |
| nome | ✅ | `Anime & Fantasia` |
| paleta.background | ✅ | `#0D1B3E` — hex |
| paleta.textoPrincipal | ✅ | `#F0F8FF` — hex |
| paleta.textoSecundario | ✅ | `#FF9EBC` — hex |
| paleta.cards | ✅ | `#1A2F6B` — hex |
| paleta.botoes | ✅ | `#FF4D8E` — hex |
| paleta.particulas | ✅ | `Pétalas de sakura, estrelas animadas` — descrição textual |
| microcopys.contador | ✅ | `Temporadas juntos` |
| microcopys.galeria | ✅ | `Frames do episódio` |
| microcopys.playlist | ✅ | `Opening do nosso anime` |
| microcopys.linhaDoTempo | ✅ | `Arcos da nossa história` |
| microcopys.flipCards | ✅ | `Cenas do nosso anime` |
| microcopys.modoDestino | ✅ | `Compatibilidade do destino` |
| microcopys.conquistas | ✅ | `Arcos completados` |
| ori.aura | ✅ | `Luz de chakra / aura de personagem poderoso em dourado e branco` — descrição textual |
| ori.capa | ✅ | `Uniforme de personagem de anime (estilo escola ou aventura, com símbolo do casal)` — descrição textual |
| ori.segura | ✅ | `Uma espada de luz estilizada ou orbe mágico` — descrição textual |
| ori.bau[] | ✅ | 3 itens: `Mangás`, `Cards de personagem`, `Itens especiais do anime` |
| frases.abertura | ✅ | `Episódio especial: essa temporada foi feita só para você.` |
| frases.carta | ✅ | `Essa é a cena que os fãs guardam para sempre.` |
| frases.jogo | ✅ | `Próximo arco desbloqueado. Vocês são os protagonistas.` |
| frases.telaFinal | ✅ | `Toda grande história tem uma cena assim. Essa foi a de vocês.` |
| jogo.personagem | ✅ | `Ori em estilo anime com aura épica e uniforme de protagonista` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 4 itens |

### 🏎️ Motores & Estrada

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🏎️` |
| nome | ✅ | `Motores & Estrada` |
| paleta.background | ✅ | `#0A0A0A` — hex |
| paleta.textoPrincipal | ✅ | `#F5F5F5` — hex |
| paleta.textoSecundario | ✅ | `#FF1C1C` — hex |
| paleta.cards | ✅ | `#1F1F1F` — hex |
| paleta.botoes | ✅ | `#CC0000` — hex |
| paleta.particulas | ✅ | `Faíscas de metal, rastros de velocidade` — descrição textual |
| microcopys.contador | ✅ | `Quilômetros rodados` |
| microcopys.galeria | ✅ | `Fotos da estrada` |
| microcopys.playlist | ✅ | `Trilha da estrada` |
| microcopys.linhaDoTempo | ✅ | `Paradas da nossa rota` |
| microcopys.flipCards | ✅ | `Mensagens do painel` |
| microcopys.modoDestino | ✅ | `Sintonia na estrada` |
| microcopys.conquistas | ✅ | `Troféus de pista` |
| ori.aura | ✅ | `Rastro de velocidade em vermelho e laranja` — descrição textual |
| ori.capa | ✅ | `Jaqueta de piloto com capacete apoiado no braço` — descrição textual |
| ori.segura | ✅ | `Uma chave de ignição dourada` — descrição textual |
| ori.bau[] | ✅ | 3 itens: `Mapas de estrada`, `Pneus miniatura`, `Troféus de corrida` |
| frases.abertura | ✅ | `Motor ligado. Próxima parada: a história de vocês.` |
| frases.carta | ✅ | `Essa mensagem viajou na velocidade do coração.` |
| frases.jogo | ✅ | `Acelerou? Cada curva revela uma memória nova de vocês.` |
| frases.telaFinal | ✅ | `A estrada de vocês ainda tem muito asfalto pela frente.` |
| jogo.personagem | ✅ | `Ori com capacete de piloto e jaqueta de couro` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 4 itens |

### 🌾 Agro & Sertanejo

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🌾` |
| nome | ✅ | `Agro & Sertanejo` |
| paleta.background | ✅ | `#3B1F0A` — hex |
| paleta.textoPrincipal | ✅ | `#F5E6C8` — hex |
| paleta.textoSecundario | ✅ | `#D4A017` — hex |
| paleta.cards | ✅ | `#5C2E0E` — hex |
| paleta.botoes | ✅ | `#E07B3B` — hex |
| paleta.particulas | ✅ | `Folhas de palha, estrelas do sertão` — descrição textual |
| microcopys.contador | ✅ | `Tempo de parceria` |
| microcopys.galeria | ✅ | `Retratos do campo` |
| microcopys.playlist | ✅ | `Modão do casal` |
| microcopys.linhaDoTempo | ✅ | `Colheitas do nosso amor` |
| microcopys.flipCards | ✅ | `Cartas do campo` |
| microcopys.modoDestino | ✅ | `Parceria no campo` |
| microcopys.conquistas | ✅ | `Medalhas do campo` |
| ori.aura | ✅ | `Luz quente de pôr do sol no campo` — descrição textual |
| ori.capa | ✅ | `Camisa xadrez com chapéu de palha` — descrição textual |
| ori.segura | ✅ | `Uma ferradura dourada de sorte` — descrição textual |
| ori.bau[] | ✅ | 4 itens: `Cartas manuscritas`, `Esporas`, `Fotos de fazenda vintage`, `Flores do campo` |
| frases.abertura | ✅ | `O sol tá baixando. E essa história merece ser contada com o pé na terra.` |
| frases.carta | ✅ | `Isso saiu do coração, igual modão que fica na cabeça pra sempre.` |
| frases.jogo | ✅ | `Laço certo. Cada memória que você colher é sua.` |
| frases.telaFinal | ✅ | `Amor raiz é assim: cresce devagar, mas nunca arranca.` |
| jogo.personagem | ✅ | `Ori com chapéu de palha, camisa xadrez e laço na mão` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 4 itens |

### 🤍 Fé & Propósito

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🤍` |
| nome | ✅ | `Fé & Propósito` |
| paleta.background | ✅ | `#0B1E3D` — hex |
| paleta.textoPrincipal | ✅ | `#FFFFFF` — hex |
| paleta.textoSecundario | ✅ | `#F4C56A` — hex |
| paleta.cards | ✅ | `#162D5B` — hex |
| paleta.botoes | ✅ | `#D4AF37` — hex |
| paleta.particulas | ✅ | `Raios de luz suaves, pombas estilizadas` — descrição textual |
| microcopys.contador | ✅ | `Tempo de graça` |
| microcopys.galeria | ✅ | `Retratos de gratidão` |
| microcopys.playlist | ✅ | `Louvores do casal` |
| microcopys.linhaDoTempo | ✅ | `Marcos da nossa fé` |
| microcopys.flipCards | ✅ | `Palavras guardadas` |
| microcopys.modoDestino | ✅ | `União abençoada` |
| microcopys.conquistas | ✅ | `Graças alcançadas` |
| ori.aura | ✅ | `Luz radiante em branco e dourado irradiando do corpo` — descrição textual |
| ori.capa | ✅ | `Manto branco com detalhes em dourado` — descrição textual |
| ori.segura | ✅ | `Uma vela acesa ou pergaminho com versículo manuscrito` — descrição textual |
| ori.bau[] | ✅ | 4 itens: `Bíblia miniatura`, `Velas`, `Flores brancas`, `Versículos escritos à mão` |
| frases.abertura | ✅ | `Que bênção estar aqui. O que foi guardado para você agora pode ser aberto.` |
| frases.carta | ✅ | `Algumas palavras só saem quando o coração está cheio de gratidão.` |
| frases.jogo | ✅ | `Cada bênção revelada foi colocada aqui com propósito.` |
| frases.telaFinal | ✅ | `Essa história tem a marca de quem cuida. E sempre vai ter.` |
| jogo.personagem | ✅ | `Ori com manto branco, sereno e luminoso` — descrição textual |
| jogo.cenario[] | ✅ | 3 itens |
| jogo.coletaveis[] | ✅ | 4 itens |
| jogo.obstaculos[] | ✅ | 4 itens |

### Resumo de preenchimento

| Universo | Campos preenchidos | Campos vazios | % completo |
|---|---|---|---|
| viagem | 28 | 0 | 100% |
| historias | 27 | 1 (`ori.bau` tem 2 em vez de 3~4) | 96% |
| gamer | 28 | 0 | 100% |
| musica | 28 | 0 | 100% |
| evolucao | 28 | 0 | 100% |
| futebol | 27 | 1 (`jogo.obstaculos` tem 3 em vez de 4) | 96% |
| pet | 28 | 0 | 100% |
| astros | 27 | 1 (`jogo.coletaveis` tem 3 em vez de 4) | 96% |
| anime | 28 | 0 | 100% |
| motores | 28 | 0 | 100% |
| agro | 28 | 0 | 100% |
| fe | 28 | 0 | 100% |

> **Nota**: "Campos vazios" refere-se a arrays com menos itens que a maioria dos outros universos. Nenhum campo está literalmente `undefined` ou `null`.

---

## Entrega 3 — Mapa de personalização do entregável final

| Tela | Dados de ConfigUniverso que ela consome | Status atual |
|---|---|---|
| Tela01Abertura | `emoji`, `frases.abertura` | implementada |
| Tela02Carta | **nenhum** — usa `ctx.carta.texto` (dados do criador) | implementada |
| Tela03Galeria | **nenhum** — usa `ctx.galeria.fotos` (dados do criador) | implementada |
| Tela04Playlist | `microcopys.playlist` (label da tela) + `paleta.*` (estilo) | **inexistente** |
| Tela05FlipCards | `microcopys.flipCards` (label da tela) + `paleta.*` (estilo) | **inexistente** |
| Tela06LinhaTempo | `microcopys.linhaDoTempo` (label da tela) + `paleta.*` (estilo) | **inexistente** |
| Tela07Conquistas | `microcopys.conquistas` (label da tela) + `paleta.*` (estilo) | **inexistente** |
| Tela08Contador | `microcopys.contador` (label potencial) — hoje usa `getContadorTexto()` de `lib/presente/contador.ts` | implementada |
| Tela09ModoDestino | `microcopys.modoDestino` (label da tela) + `paleta.*` (estilo) | **inexistente** |
| Tela10MapaEstrelas | **nenhum no ConfigUniverso** — dados vêm de `ctx.extras.mapaEstrelas` | **inexistente** |
| Tela11Jogo | `frases.jogo`, `jogo.personagem`, `jogo.cenario[]`, `jogo.coletaveis[]`, `jogo.obstaculos[]`, `paleta.*` | **inexistente** |
| Tela12CartaFinal | `frases.carta` (potencial) — hoje usa `ctx.cartaFinal.texto` | **inexistente** |
| Tela13Proposta | **nenhum** — usa `ctx.extras.proposta.texto`, botões hardcoded "Sim"/"Ainda não" | implementada (dentro de `TelaFim.tsx`) |
| Tela14Fim | `emoji`, `frases.telaFinal` | implementada |

---

## Entrega 4 — Diagnóstico dos campos de personalização

### 1. PALETA

**Formato dos campos:**

| Campo | Formato | Exemplo |
|---|---|---|
| `background` | Hexadecimal `#RRGGBB` | `#0D2E4C`, `#2A0808` |
| `textoPrincipal` | Hexadecimal `#RRGGBB` | `#F5EDD6`, `#FDF8F5` |
| `textoSecundario` | Hexadecimal `#RRGGBB` | `#F4C56A`, `#D4AF37` |
| `cards` | Hexadecimal `#RRGGBB` | `#1B4F72`, `#4A0E0E` |
| `botoes` | Hexadecimal `#RRGGBB` | `#2E9E94`, `#FFD700` |
| `particulas` | **Descrição textual** (não hex) | `estrelas e faíscas douradas`, `Pixels e partículas neon` |

**Compatibilidade com CSS direto:**
- `background`, `textoPrincipal`, `textoSecundario`, `cards`, `botoes` — **sim**, podem ser usados diretamente em `style={{ color: ... }}` ou `style={{ backgroundColor: ... }}`.
- `particulas` — **não** é compatível com CSS direto. É descrição para efeito visual/animado que precisa de implementação customizada (canvas, CSS animation, ou partículas via biblioteca).

**Inconsistência de formato:**
- Todos os 12 universos seguem o mesmo padrão: 5 campos hex + 1 campo textual (`particulas`).
- **Não há inconsistência** entre universos — o formato é uniforme.

### 2. ORI

**Formato dos campos:**

| Campo | Formato |
|---|---|
| `ori.aura` | Descrição textual |
| `ori.capa` | Descrição textual |
| `ori.segura` | Descrição textual |
| `ori.bau[]` | Array de descrições textuais |

**São descrições textuais, NÃO asset paths.**

Exemplos:
- `ori.aura`: `Luz de farol de avião / bússola luminosa`
- `ori.capa`: `Colete de explorador com bússola pendurada no pescoço`
- `ori.segura`: `Uma bússola vintage dourada`
- `ori.bau[0]`: `Passaporte carimbado`

**Caminho para transformar em assets reais:**
- Não existe pipeline de geração de assets a partir dessas descrições.
- Seria necessário: (1) criar prompts de IA para gerar imagens/SVG do Ori por universo, ou (2) contratar ilustrador para produzir assets conforme as descrições.

**Uso de `ori.bau[]`:**
- Não é consumido por nenhum componente hoje.

### 3. JOGO

**Formato dos campos:**

| Campo | Formato |
|---|---|
| `jogo.personagem` | Descrição textual |
| `jogo.cenario[]` | Array de descrições textuais |
| `jogo.coletaveis[]` | Array de descrições textuais |
| `jogo.obstaculos[]` | Array de descrições textuais |

**São descrições textuais, NÃO asset paths.**

Exemplos:
- `jogo.personagem`: `Ori com mochila de explorador, boné, óculos de sol`
- `jogo.cenario[0]`: `Praia ao entardecer — areia, palmeiras, ondas suaves`
- `jogo.coletaveis[0]`: `Polaroids`
- `jogo.obstaculos[0]`: `Tempestades`

**Tela11Jogo existe?**
- **Não.** Não há arquivo `TelaJogo.tsx` ou similar em `app/p/[slug]/_components/templates/`.
- Os dados de jogo existem em `ConfigUniverso`, mas não há componente que os consuma.
- O único consumo relacionado a jogo é em `context.tsx` (`ctx.extras.jogo.ativo`) e na API `/api/jogo/estado`, que usam o flag de ativação vindo de `ExperienciaData` (dados do presente), não de `ConfigUniverso`.

### 4. MICROCOPYS

**Formato:**
- Todas as 84 strings (12 universos × 7 campos) são **strings puras**, sem HTML, sem markdown.

**Comprimentos:**

| Campo | Mais curto | Mais longo | Diferença |
|---|---|---|---|
| `contador` | `Tempo de família` (pet, 18) | `Duração da nossa história` (historias, 24) | 6 chars |
| `galeria` | `Capas de álbum` (musica, 14) | `Retratos de gratidão` (fe, 22) | 8 chars |
| `playlist` | `Sons de casa` (pet, 14) / `Nossa playlist` (musica, 14) | `Trilha sonora original` (historias, 24) / `Frequências do universo` (astros, 24) | 10 chars |
| `linhaDoTempo` | `Melhores lances` (futebol, 16) | `Constelação de marcos` (astros, 24) | 8 chars |
| `flipCards` | `Itens raros` (gamer, 11) | `Mensagens do painel` (motores, 20) | 9 chars |
| `modoDestino` | `Destino em comum` (viagem, 16) / `Sintonia astral` (astros, 16) | `Nota da crítica especializada` (historias, 30) | 14 chars |
| `conquistas` | `Achievements` (gamer, 11) / `Metas batidas` (evolucao, 13) | `Memórias da família` (pet, 20) | 9 chars |

**Risco de layout:**
- `modoDestino` tem a maior variação: `16` → `30` caracteres (diferença de 14 chars, quase dobro).
- Se usado como label de botão ou título pequeno, universos como `historias` (`Nota da crítica especializada`, 30 chars) podem quebrar layout em mobile ou em cards pequenos.
- `gamer.conquistas` = `Achievements` (11 chars) é muito curto e pode parecer desalinhado visualmente se outros universos usam labels mais longos na mesma posição.

### 5. FRASES

**Comprimentos por campo:**

| Campo | Mais curta | Mais longa | Diferença (chars) |
|---|---|---|---|
| `frases.abertura` | `Prepare a pipoca. O filme de vocês vai começar.` (historias, 50) / `Motor ligado. Próxima parada: a história de vocês.` (motores, 50) | `Que bênção estar aqui. O que foi guardado para você agora pode ser aberto.` (fe, 74) | 24 |
| `frases.carta` | `Essa é a cena que os fãs guardam para sempre.` (anime, 44) | `Item raro encontrado. Leia com cuidado — foi craftado especialmente para você.` (gamer, 74) | 30 |
| `frases.jogo` | `Ação! Abra a próxima cena.` (historias, 27) | `Pra fazer gol, precisa de parceria. Vocês têm isso de sobra.` (futebol, 62) | 35 |
| `frases.telaFinal` | `Amor raiz é assim: cresce devagar, mas nunca arranca.` (agro, 54) | `Relacionamento é como treino: fica melhor a cada dia que você aparece.` (evolucao, 70) | 16 |

**Impacto no layout:**
- `frases.abertura` é renderizado como `<h1>` em `TelaAbertura` com `text-3xl sm:text-4xl`. A variação de 24 caracteres entre a mais curta e a mais longa pode causar quebra de linha em telas pequenas no universo `fe`, mas não deve quebrar o layout structuralmente (é texto fluido).
- `frases.telaFinal` é renderizado como `<h2>` em `TelaFim` com `text-3xl`. Variação de 16 chars é aceitável.
- `frases.carta` e `frases.jogo` não são consumidos por nenhum componente hoje, então não afetam layout atual.

---

## Entrega 5 — O que está faltando no contrato

### CAMPOS QUE FALTAM NO CONTRATO

| Campo necessário | Confirmado existe em ConfigUniverso? | Onde seria usado |
|---|---|---|
| **Label do universo para o destinatário** | ❌ Não — `nome` é usado internamente no wizard (`StepUniverso.tsx`) para o criador escolher. Não há campo separado para o que o destinatário vê. | Tela01Abertura poderia mostrar "Universo: Viagem & Aventuras" ao destinatário. |
| **Cor hex para partículas CSS** | ❌ Não — `paleta.particulas` é descrição textual em todos os 12 universos. | Qualquer tela que implemente efeitos de partículas precisaria de uma cor hex real para CSS/canvas. |
| **Asset path do Ori por universo** | ❌ Não — `ori.*` são apenas descrições textuais. Nenhum campo aponta para PNG/SVG real. | Tela01Abertura, Tela14Fim, ou tela intermediária que mostre o Ori como mascote. |
| **Música de fundo / som ambiente** | ❌ Não existe nenhum campo de áudio. | Telas poderiam ter trilha sonora temática por universo. |
| **Fonte tipográfica do universo** | ❌ Não existe. | Hoje `TelaAbertura` e `TelaFim` usam hardcoded `fontFamily: 'Dancing Script, cursive'`. Um campo `tipografia` permitiria fontes diferentes por universo. |
| **Ícone/ilustração para cada tela** | ❌ Não existe. | Cada tela poderia ter um ícone temático além do `emoji` do universo. |
| **Descrição do universo (subtítulo)** | ❌ Não existe. | Tela01Abertura poderia ter um subtítulo explicando o tema. |

### CAMPOS QUE EXISTEM MAS TALVEZ SEJAM DESNECESSÁRIOS

> Atenção: "desnecessários" significa "não consumidos por nenhuma tela implementada ou planejada **hoje**". Se as 14 telas forem implementadas conforme o contrato, esses campos podem se tornar necessários.

| Campo | Usado hoje? | Justificativa |
|---|---|---|
| `paleta.background` | ❌ Não | Todas as telas usam `var(--color-bg)` do design system global. Nenhuma tela aplica a cor do universo diretamente. |
| `paleta.textoPrincipal` | ❌ Não | Telas usam `var(--color-text)`. |
| `paleta.textoSecundario` | ❌ Não | Telas usam `var(--color-text-muted)`. |
| `paleta.cards` | ❌ Não | Telas usam `var(--color-surface)`. |
| `paleta.particulas` | ❌ Não | Descrições textuais sem implementação de partículas em nenhuma tela. |
| `microcopys.galeria` | ❌ Não | `Tela03Galeria` usa texto hardcoded. |
| `microcopys.playlist` | ❌ Não | `Tela04Playlist` não existe. |
| `microcopys.linhaDoTempo` | ❌ Não | `Tela06LinhaTempo` não existe. |
| `microcopys.flipCards` | ❌ Não | `Tela05FlipCards` não existe. |
| `microcopys.modoDestino` | ❌ Não | `Tela09ModoDestino` não existe. |
| `microcopys.conquistas` | ❌ Não | `Tela07Conquistas` não existe. |
| `ori.aura` | ❌ Não | Nenhuma tela renderiza o Ori. |
| `ori.capa` | ❌ Não | Nenhuma tela renderiza o Ori. |
| `ori.segura` | ❌ Não | Nenhuma tela renderiza o Ori. |
| `ori.bau[]` | ❌ Não | Nenhuma tela renderiza o Ori ou baú. |
| `frases.carta` | ❌ Não | `Tela02Carta` e `Tela12CartaFinal` usam `ctx.carta.texto` e `ctx.cartaFinal.texto` (dados do criador), não `frases.carta`. |
| `frases.jogo` | ❌ Não | `Tela11Jogo` não existe. |
| `jogo.personagem` | ❌ Não | `Tela11Jogo` não existe. |
| `jogo.cenario[]` | ❌ Não | `Tela11Jogo` não existe. |
| `jogo.coletaveis[]` | ❌ Não | `Tela11Jogo` não existe. |
| `jogo.obstaculos[]` | ❌ Não | `Tela11Jogo` não existe. |

### Campos realmente consumidos hoje

Apenas **4 campos** do contrato `ConfigUniverso` são lidos por componentes do entregável final (`/p/[slug]`):

1. `emoji` — `TelaAbertura`, `TelaFim`, `TelaDesbloqueioPage`
2. `frases.abertura` — `TelaAbertura`
3. `frases.telaFinal` — `TelaFim`
4. `paleta.botoes` — `PreviewVivo` (wizard do criador, **não** entregável final)

---

## Apêndice — Arquivos consultados

- `lib/universos/index.ts` — contrato `ConfigUniverso` + `UNIVERSOS`
- `lib/presente/contador.ts` — `getContadorTexto()` (textos de contador por universo)
- `app/p/[slug]/_components/templates/TelaAbertura.tsx`
- `app/p/[slug]/_components/templates/TelaCarta.tsx`
- `app/p/[slug]/_components/templates/TelaGaleria.tsx`
- `app/p/[slug]/_components/templates/TelaContador.tsx`
- `app/p/[slug]/_components/templates/TelaFim.tsx`
- `app/p/[slug]/_components/templates/MvpExperience.tsx`
- `app/p/[slug]/_components/templates/context.tsx`
- `app/p/[slug]/_components/templateRouter.tsx`
- `app/p/[slug]/_components/TelaDesbloqueioPage.tsx`
- `app/criar/_components/steps/PreviewVivo.tsx`
- `app/criar/_components/steps/StepUniverso.tsx`
