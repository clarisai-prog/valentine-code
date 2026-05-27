# Mapa de Universos — Espaço AmOri

> Estado atual: 2026-05-27

---

## ENTREGA 1 — Mapa do contrato ConfigUniverso

| Campo | Tipo | Usado em algum componente? | Onde é consumido | Relacionado ao entregável final? |
|---|---|---|---|---|
| `id` | `UniversoId` (literal union) | ✅ | `lib/universos/index.ts` (mapa UNIVERSOS); `app/admin/simular/preview/page.tsx` (validação); `app/criar/_components/steps/StepUniverso.tsx` (listagem e seleção) | ❌ Não — é chave interna do mapa |
| `emoji` | `string` | ✅ | `app/criar/_components/steps/StepUniverso.tsx` (renderiza emoji no card de seleção); `app/criar/_components/steps/PreviewVivo.tsx` (badge e header do preview) | ⚠️ Indiretamente — usado no preview do criador, não no entregável do destinatário |
| `nome` | `string` | ✅ | `app/criar/_components/steps/StepUniverso.tsx` (label do card); `app/criar/_components/steps/PreviewVivo.tsx` (badge e header); `app/admin/simular/page.tsx` (listagem) | ⚠️ Indiretamente — usado no preview do criador; a Tela01Abertura provavelmente usaria no entregável |
| `paleta.background` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — background da experiência do destinatário |
| `paleta.textoPrincipal` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — cor primária de texto no entregável |
| `paleta.textoSecundario` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — cor de destaque/accent no entregável |
| `paleta.cards` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — cor de fundo de cards no entregável |
| `paleta.botoes` | `string` | ✅ | `app/criar/_components/steps/PreviewVivo.tsx` (cor do botão flutuante, header badge, bordas) | ⚠️ Parcial — usado no preview do criador; seria reutilizado nos botões do entregável |
| `paleta.particulas` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — descrição do efeito de partículas no entregável |
| `microcopys.contador` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — label da Tela08Contador |
| `microcopys.galeria` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — label/título da Tela03Galeria |
| `microcopys.playlist` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — label/título da Tela04Playlist |
| `microcopys.linhaDoTempo` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — label/título da Tela06LinhaTempo |
| `microcopys.flipCards` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — label/título da Tela05FlipCards |
| `microcopys.modoDestino` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — label/título da Tela09ModoDestino |
| `microcopys.conquistas` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — label/título da Tela07Conquistas |
| `ori.aura` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — descrição visual do Ori para renderização/ilustração |
| `ori.capa` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — descrição visual da vestimenta do Ori |
| `ori.segura` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — descrição visual do objeto que o Ori segura |
| `ori.bau[]` | `string[]` | ❌ | Nenhum consumo identificado | ✅ Sim — itens do baú (lista de descrições textuais) |
| `frases.abertura` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — frase da Tela01Abertura |
| `frases.carta` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — frase introdutória da Tela02Carta |
| `frases.jogo` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — frase da Tela11Jogo |
| `frases.telaFinal` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — frase da Tela14Fim |
| `jogo.personagem` | `string` | ❌ | Nenhum consumo identificado | ✅ Sim — descrição do personagem do jogo |
| `jogo.cenario[]` | `string[]` | ❌ | Nenhum consumo identificado | ✅ Sim — fases/cenários do jogo |
| `jogo.coletaveis[]` | `string[]` | ❌ | Nenhum consumo identificado | ✅ Sim — itens coletáveis do jogo |
| `jogo.obstaculos[]` | `string[]` | ❌ | Nenhum consumo identificado | ✅ Sim — obstáculos do jogo |

---

## ENTREGA 2 — Estado de cada universo

### viagem

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `✈️` |
| nome | ✅ | `Viagem & Aventuras` |
| paleta.background | ✅ | `#0D2E4C` — cor hex |
| paleta.textoPrincipal | ✅ | `#F5EDD6` — cor hex |
| paleta.textoSecundario | ✅ | `#F4C56A` — cor hex |
| paleta.cards | ✅ | `#1B4F72` — cor hex |
| paleta.botoes | ✅ | `#2E9E94` — cor hex |
| paleta.particulas | ✅ | `"estrelas e faíscas douradas"` — descrição textual |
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

### historias

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🎬` |
| nome | ✅ | `Histórias` |
| paleta.background | ✅ | `#2A0808` — cor hex |
| paleta.textoPrincipal | ✅ | `#FDF8F5` — cor hex |
| paleta.textoSecundario | ✅ | `#D4AF37` — cor hex |
| paleta.cards | ✅ | `#4A0E0E` — cor hex |
| paleta.botoes | ✅ | `#FFD700` — cor hex |
| paleta.particulas | ✅ | `"Pó de ouro / faíscas"` — descrição textual |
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

### gamer

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🎮` |
| nome | ✅ | `Gamer` |
| paleta.background | ✅ | `#1A0A2E` — cor hex |
| paleta.textoPrincipal | ✅ | `#F0F0FF` — cor hex |
| paleta.textoSecundario | ✅ | `#39FF14` — cor hex |
| paleta.cards | ✅ | `#2D1B69` — cor hex |
| paleta.botoes | ✅ | `#0080FF` — cor hex |
| paleta.particulas | ✅ | `"Pixels e partículas neon"` — descrição textual |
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

### musica

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🎵` |
| nome | ✅ | `Música` |
| paleta.background | ✅ | `#1C1040` — cor hex |
| paleta.textoPrincipal | ✅ | `#FFFFFF` — cor hex |
| paleta.textoSecundario | ✅ | `#FFE135` — cor hex |
| paleta.cards | ✅ | `#2D1B53` — cor hex |
| paleta.botoes | ✅ | `#FF3D9A` — cor hex |
| paleta.particulas | ✅ | `"Notas musicais flutuantes"` — descrição textual |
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

### evolucao

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `💪` |
| nome | ✅ | `Evolução & Corpo` |
| paleta.background | ✅ | `#111111` — cor hex |
| paleta.textoPrincipal | ✅ | `#F5F5F5` — cor hex |
| paleta.textoSecundario | ✅ | `#FF6B2B` — cor hex |
| paleta.cards | ✅ | `#222222` — cor hex |
| paleta.botoes | ✅ | `#FF4500` — cor hex |
| paleta.particulas | ✅ | `"Raios e sparks de energia"` — descrição textual |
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

### futebol

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `⚽` |
| nome | ✅ | `Futebol & Torcida` |
| paleta.background | ✅ | `#0A2E1A` — cor hex |
| paleta.textoPrincipal | ✅ | `#FFFFFF` — cor hex |
| paleta.textoSecundario | ✅ | `#FFD700` — cor hex |
| paleta.cards | ✅ | `#1A4D2E` — cor hex |
| paleta.botoes | ✅ | `#FFD700` — cor hex |
| paleta.particulas | ✅ | `"Confetes coloridos"` — descrição textual |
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

### pet

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🐾` |
| nome | ✅ | `Pet & Lar` |
| paleta.background | ✅ | `#3D1F0A` — cor hex |
| paleta.textoPrincipal | ✅ | `#FEF5E7` — cor hex |
| paleta.textoSecundario | ✅ | `#E07B3B` — cor hex |
| paleta.cards | ✅ | `#6B3220` — cor hex |
| paleta.botoes | ✅ | `#F5A623` — cor hex |
| paleta.particulas | ✅ | `"Patinhas flutuando / corações"` — descrição textual |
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

### astros

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🔮` |
| nome | ✅ | `Astros & Energia` |
| paleta.background | ✅ | `#0B0B2D` — cor hex |
| paleta.textoPrincipal | ✅ | `#C8C0FF` — cor hex |
| paleta.textoSecundario | ✅ | `#F4C56A` — cor hex |
| paleta.cards | ✅ | `#1A1050` — cor hex |
| paleta.botoes | ✅ | `#7C3AED` — cor hex |
| paleta.particulas | ✅ | `"Estrelas, lua crescente, constelações"` — descrição textual |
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

### anime

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🍥` |
| nome | ✅ | `Anime & Fantasia` |
| paleta.background | ✅ | `#0D1B3E` — cor hex |
| paleta.textoPrincipal | ✅ | `#F0F8FF` — cor hex |
| paleta.textoSecundario | ✅ | `#FF9EBC` — cor hex |
| paleta.cards | ✅ | `#1A2F6B` — cor hex |
| paleta.botoes | ✅ | `#FF4D8E` — cor hex |
| paleta.particulas | ✅ | `"Pétalas de sakura, estrelas animadas"` — descrição textual |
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

### motores

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🏎️` |
| nome | ✅ | `Motores & Estrada` |
| paleta.background | ✅ | `#0A0A0A` — cor hex |
| paleta.textoPrincipal | ✅ | `#F5F5F5` — cor hex |
| paleta.textoSecundario | ✅ | `#FF1C1C` — cor hex |
| paleta.cards | ✅ | `#1F1F1F` — cor hex |
| paleta.botoes | ✅ | `#CC0000` — cor hex |
| paleta.particulas | ✅ | `"Faíscas de metal, rastros de velocidade"` — descrição textual |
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

### agro

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🌾` |
| nome | ✅ | `Agro & Sertanejo` |
| paleta.background | ✅ | `#3B1F0A` — cor hex |
| paleta.textoPrincipal | ✅ | `#F5E6C8` — cor hex |
| paleta.textoSecundario | ✅ | `#D4A017` — cor hex |
| paleta.cards | ✅ | `#5C2E0E` — cor hex |
| paleta.botoes | ✅ | `#E07B3B` — cor hex |
| paleta.particulas | ✅ | `"Folhas de palha, estrelas do sertão"` — descrição textual |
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

### fe

| Campo | Preenchido? | Observação |
|---|---|---|
| emoji | ✅ | `🤍` |
| nome | ✅ | `Fé & Propósito` |
| paleta.background | ✅ | `#0B1E3D` — cor hex |
| paleta.textoPrincipal | ✅ | `#FFFFFF` — cor hex |
| paleta.textoSecundario | ✅ | `#F4C56A` — cor hex |
| paleta.cards | ✅ | `#162D5B` — cor hex |
| paleta.botoes | ✅ | `#D4AF37` — cor hex |
| paleta.particulas | ✅ | `"Raios de luz suaves, pombas estilizadas"` — descrição textual |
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

---

### Resumo por universo

| Universo | Campos preenchidos | Campos vazios | % completo |
|---|---|---|---|
| viagem | 25 | 0 | 100% |
| historias | 25 | 0 | 100% |
| gamer | 25 | 0 | 100% |
| musica | 25 | 0 | 100% |
| evolucao | 25 | 0 | 100% |
| futebol | 25 | 0 | 100% |
| pet | 25 | 0 | 100% |
| astros | 25 | 0 | 100% |
| anime | 25 | 0 | 100% |
| motores | 25 | 0 | 100% |
| agro | 25 | 0 | 100% |
| fe | 25 | 0 | 100% |

> Nota: 100% dos campos do contrato `ConfigUniverso` estão preenchidos para todos os 12 universos. Nenhum campo é `undefined`, `null` ou string vazia.

---

## ENTREGA 3 — Mapa de personalização do entregável final

> O entregável final são as 14 telas que o destinatário vê em `/p/[slug]`.
> Status atual: **nenhuma tela implementada**. A pasta `app/p/[slug]/_components/templates/` contém apenas `context.tsx`. `templateRouter.tsx` e `TelaDesbloqueioPage.tsx` são stubs que retornam `null`.

| Tela | Dados de ConfigUniverso que ela consome | Status atual |
|---|---|---|
| Tela01Abertura | `frases.abertura`, `paleta.background`, `paleta.textoPrincipal`, `paleta.textoSecundario`, `paleta.particulas` | stub |
| Tela02Carta | `frases.carta`, `paleta.background`, `paleta.textoPrincipal`, `paleta.textoSecundario` | stub |
| Tela03Galeria | `microcopys.galeria`, `paleta.background`, `paleta.cards`, `paleta.textoPrincipal` | stub |
| Tela04Playlist | `microcopys.playlist`, `paleta.background`, `paleta.cards`, `paleta.textoPrincipal`, `paleta.botoes` | stub |
| Tela05FlipCards | `microcopys.flipCards`, `paleta.background`, `paleta.cards`, `paleta.textoPrincipal` | stub |
| Tela06LinhaTempo | `microcopys.linhaDoTempo`, `paleta.background`, `paleta.cards`, `paleta.textoPrincipal` | stub |
| Tela07Conquistas | `microcopys.conquistas`, `paleta.background`, `paleta.cards`, `paleta.textoPrincipal`, `paleta.textoSecundario` | stub |
| Tela08Contador | `microcopys.contador`, `paleta.background`, `paleta.textoPrincipal`, `paleta.textoSecundario` | stub |
| Tela09ModoDestino | `microcopys.modoDestino`, `paleta.background`, `paleta.cards`, `paleta.textoPrincipal`, `paleta.botoes` | stub |
| Tela10MapaEstrelas | `paleta.background`, `paleta.textoPrincipal`, `paleta.textoSecundario`, `paleta.particulas` | stub |
| Tela11Jogo | `frases.jogo`, `jogo.personagem`, `jogo.cenario[]`, `jogo.coletaveis[]`, `jogo.obstaculos[]`, `paleta.background`, `paleta.botoes` | stub |
| Tela12CartaFinal | `paleta.background`, `paleta.textoPrincipal` | stub |
| Tela13Proposta | `paleta.background`, `paleta.cards`, `paleta.botoes`, `paleta.textoPrincipal` | stub |
| Tela14Fim | `frases.telaFinal`, `paleta.background`, `paleta.textoPrincipal`, `paleta.textoSecundario`, `paleta.particulas` | stub |

> Toda a pasta `templates/` está vazia exceto por `context.tsx`. O `README.md` de `app/p/[slug]/` descreve as 14 telas como planejadas, mas nenhuma foi criada.

---

## ENTREGA 4 — Diagnóstico dos campos de personalização

### 1. PALETA

| Campo | Formato | Compatível com CSS inline? |
|---|---|---|
| `paleta.background` | Hex (`#0D2E4C`, `#2A0808`, etc.) | ✅ Sim — `style={{ backgroundColor: paleta.background }}` funciona diretamente |
| `paleta.textoPrincipal` | Hex (`#F5EDD6`, `#FDF8F5`, etc.) | ✅ Sim — `style={{ color: paleta.textoPrincipal }}` funciona diretamente |
| `paleta.textoSecundario` | Hex (`#F4C56A`, `#D4AF37`, etc.) | ✅ Sim — `style={{ color: paleta.textoSecundario }}` funciona diretamente |
| `paleta.cards` | Hex (`#1B4F72`, `#4A0E0E`, etc.) | ✅ Sim — `style={{ backgroundColor: paleta.cards }}` funciona diretamente |
| `paleta.botoes` | Hex (`#2E9E94`, `#FFD700`, etc.) | ✅ Sim — `style={{ backgroundColor: paleta.botoes }}` funciona diretamente |
| `paleta.particulas` | **Descrição textual** (ex: `"estrelas e faíscas douradas"`, `"Pixels e partículas neon"`) | ❌ Não — não é hex, não pode ser usado diretamente em CSS. Precisa de mapeamento para um componente/efeito real. |

**Inconsistência de formato:** Sim. `paleta.particulas` é o único campo de paleta que não é hex — é descrição textual em todos os 12 universos. Não é compatível com uso direto em CSS. Os 5 campos restantes são hex consistentes e compatíveis com CSS inline.

### 2. ORI

| Campo | Formato |
|---|---|
| `ori.aura` | Descrição textual (ex: `Luz de farol de avião / bússola luminosa`) |
| `ori.capa` | Descrição textual (ex: `Colete de explorador com bússola pendurada no pescoço`) |
| `ori.segura` | Descrição textual (ex: `Uma bússola vintage dourada`) |
| `ori.bau[]` | Array de descrições textuais (ex: `["Passaporte carimbado", "Mapas dobrados", ...]`) |

**São descrições textuais ou assets reais?** São 100% descrições textuais. Nenhum campo contém path para PNG, SVG ou qualquer asset real.

**Caminho para transformar em assets reais:** Não existe pipeline definido. As descrições podem ser usadas para:
- Gerar imagens via IA (DALL-E, Midjourney, etc.) com base no prompt
- Direcionar um ilustrador/animador
- Servir como fallback de alt-text se o asset não carregar

**`ori.bau[]` é usado em algum componente hoje?** Não. Nenhum consumo identificado em toda a codebase.

### 3. JOGO

| Campo | Formato |
|---|---|
| `jogo.personagem` | Descrição textual (ex: `Ori com mochila de explorador, boné, óculos de sol`) |
| `jogo.cenario[]` | Array de descrições textuais (cenários) |
| `jogo.coletaveis[]` | Array de descrições textuais (itens coletáveis) |
| `jogo.obstaculos[]` | Array de descrições textuais (obstáculos) |

**São descrições textuais ou assets reais?** São 100% descrições textuais. Nenhum campo contém path para assets.

**A Tela11Jogo existe como componente?** Não. Não há nenhum arquivo `TelaJogo.tsx` ou similar. `templateRouter.tsx` é um stub que retorna `null`. O campo `jogo` é mencionado apenas no `README.md` e no tipo `ConfigUniverso`.

### 4. MICROCOPYS

| Campo | Formato | Comprimento (palavras) | Comprimento (caracteres) |
|---|---|---|---|
| `microcopys.contador` | String pura | 2–4 | 14–28 |
| `microcopys.galeria` | String pura | 2–3 | 13–21 |
| `microcopys.playlist` | String pura | 2–3 | 13–21 |
| `microcopys.linhaDoTempo` | String pura | 3–5 | 17–30 |
| `microcopys.flipCards` | String pura | 2–3 | 13–20 |
| `microcopys.modoDestino` | String pura | 2–4 | 14–30 |
| `microcopys.conquistas` | String pura | 2–3 | 13–21 |

**HTML ou markdown?** Não. Todas as 84 strings (7 campos × 12 universos) são strings puras sem HTML, markdown ou quebras de linha.

**Comprimento inconsistente que pode quebrar layout?**
- O mais curto: `Achievements` (gamer, conquistas) — 10 caracteres
- O mais longo: `Nota da crítica especializada` (historias, modoDestino) — 30 caracteres

Variação de ~3× entre o mais curto e o mais longo. Isso pode afetar layouts fixos ou badges compactos, mas não é crítico para títulos de seção.

### 5. FRASES

| Universo | `frases.abertura` | `frases.carta` | `frases.jogo` | `frases.telaFinal` |
|---|---|---|---|---|
| viagem | 56 | 58 | 49 | 62 |
| historias | 43 | 55 | 27 | 60 |
| gamer | 69 | 70 | 55 | 63 |
| musica | 57 | 57 | 45 | 62 |
| evolucao | 62 | 45 | 50 | 75 |
| futebol | 54 | 69 | 57 | 53 |
| pet | 52 | 55 | 52 | 62 |
| astros | 57 | 59 | 51 | 54 |
| anime | 61 | 42 | 51 | 55 |
| motores | 51 | 46 | 54 | 53 |
| agro | 72 | 63 | 44 | 48 |
| fe | 73 | 59 | 52 | 51 |

**Comprimento consistente?** Relativamente sim. Todas as frases cabem confortavelmente em uma linha de texto em mobile (limitando a ~75 caracteres). Nenhuma frase passa de 75 caracteres.

- **Frase mais curta:** `Ação! Abra a próxima cena.` (historias, jogo) — 27 caracteres
- **Frase mais longa:** `Relacionamento é como treino: fica melhor a cada dia que você aparece.` (evolucao, telaFinal) — 75 caracteres

**Impacto no layout:** Não crítico. A variação é dentro do esperado para textos animados (typewriter). A Tela01Abertura e Tela14Fim provavelmente exibem essas frases centralizadas em tela cheia, então 27–75 caracteres é aceitável.

---

## ENTREGA 5 — O que está faltando no contrato

### CAMPOS QUE FALTAM NO CONTRATO

| Campo necessário | Existe em ConfigUniverso? | Onde seria consumido | Observação |
|---|---|---|---|
| Nome/label do universo para o destinatário | ⚠️ Parcial — `nome` existe, mas é o nome interno (ex: `Gamer`) | Tela01Abertura, Tela14Fim | `nome` é usado no criador; não há campo separado para "label do destinatário". Pode ser o mesmo. |
| Cor hex para partículas CSS | ❌ Não — `paleta.particulas` é descrição textual | Qualquer tela com efeito de partículas (Tela01, Tela10, Tela14) | Não existe campo hex para cor das partículas. Seria necessário um campo como `paleta.particulasHex` ou mapeamento das descrições para cores/cores de partículas. |
| Asset path do Ori por universo | ❌ Não — `ori.*` são descrições textuais | Tela01Abertura, Tela11Jogo, Tela14Fim | Não existe campo com path para imagem/SVG do Ori. As descrições (`ori.aura`, `ori.capa`, `ori.segura`) são prompts, não assets. |
| Música de fundo ou som ambiente | ❌ Não | Tela01Abertura, Tela14Fim | Não existe campo para música tema ou som ambiente por universo. |
| Fonte tipográfica temática | ❌ Não | Todas as telas | Não existe campo para fonte específica do universo (ex: pixelada para gamer, serifada para histórias). |
| Ícone/ilustração do universo (além do emoji) | ❌ Não | Tela01Abertura, preview | Não existe campo para um ícone/ilustração SVG ou asset visual representativo do universo. |
| Descrição curta do universo (tagline) | ❌ Não | Tela01Abertura | Não existe campo para uma tagline de 1 linha que resuma o universo. |
| Cor de borda/linha do universo | ❌ Não | Tela06LinhaTempo, cards | Não existe campo dedicado para cor de bordas ou linhas de separação. Pode derivar de `paleta.textoSecundario`. |

### CAMPOS QUE EXISTEM MAS TALVEZ SEJAM DESNECESSÁRIOS

| Campo | Justificativa |
|---|---|
| `jogo.*` (todos) | O jogo é condicional (`extras.jogo.ativo`). Se o jogo for descartado ou simplificado, os 4 campos de `jogo` (personagem, cenario, coletaveis, obstaculos) não seriam consumidos. Atualmente nenhum componente os usa. |
| `ori.bau[]` | Não há nenhuma tela planejada que exiba o "baú" do Ori como lista de itens. O `README.md` das 14 telas não menciona nenhuma tela de "baú". Pode ser descartado ou transformado em metadado para geração de assets. |
| `frases.jogo` | Se a Tela11Jogo não for implementada ou for simplificada, essa frase não teria consumidor. É a frase com menor potencial de reuso em outras telas. |

---

## ANEXO — Variáveis CSS globais vs. sistema de universos

Verificação em `globals.css`: não há variáveis CSS com prefixo de universo misturadas. Todas as vars `--ori-*` e `--wiz-*` pertencem ao **design system global** (interface do criador). Nenhuma variável como `--universo-viagem-bg` ou `--universo-gamer-text` existe em `globals.css`.

**Separação confirmada:** o design system global e o sistema de universos estão fisicamente desacoplados no CSS. Os universos vivem apenas em `lib/universos/index.ts` como objetos TypeScript.
