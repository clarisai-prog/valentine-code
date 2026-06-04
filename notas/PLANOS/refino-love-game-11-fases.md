# Plano — Refino do Romantic Love Quest (11 fases = 11 lacunas)

> Refino estrutural do `love-game/` (Phaser 3 + TS + Vite) **antes da F0/integração**, fechando as 11 lacunas da análise. Cada fase = 1 lacuna, **verificada contra as referências**.
> Data: 2026-05-31 · Base de código: **Phaser 3 (template MIT)** · Física: **Arcade** · Jogo: **GRÁTIS/incluído** (decisão da usuária).

---

## Context (por que)
O scaffold atual (`love-game/`) prova a base, mas é um **MVP monolítico** (1 cena, placeholders em runtime, nível hardcoded, sem scroll/animação/integração). Antes de plugar backend/integração, vamos deixar a **estrutura sólida** (cenas, assets, tilemap, câmera, bridge, tipos, lint) pra a arte e a integração entrarem **sem refactor**. As fases 8–11 (feel/respawn/touch/anim) refinam a jogabilidade.

## ⚖️ Regra de IP / referências (LER ANTES)
- **Base de código = Phaser (MIT)** — é onde escrevemos. Comercial-OK.
- **`jakecoffman/FullScreenMario`** = CC BY-NC-SA (**não-comercial + Share-Alike viral**) + assets Nintendo → **SÓ ESTUDAR técnica; nunca copiar código nem assets.**
- **`umaim/Mario`** = **código MIT** (poderia ser copiado legalmente), **MAS** roda em **GameStartr** (engine legado ≠ Phaser → não encaixa) **e embute assets/níveis/nome da Nintendo** (IP → não shippar). → **estudar técnica (pulo, movimento de cena, criação de fase, gerador de mapas), re-implementar em Phaser, nunca shippar Mario.**
- **"Grátis" NÃO dá direito** sobre código CC-NC-SA nem sobre assets da Nintendo — é decisão de **produto** (e simplifica o gate). Arte/nome **originais** (Romantic Love Quest).
- **Princípio geral:** **nunca codar sem certeza** — em cada fase, abrir as referências citadas e conferir; faltou, buscar na web antes.

## Decisão de produto: jogo GRÁTIS
O jogo deixa de ser add-on pago. Impacto (a tratar na F0/integração, fora deste refino): o gate não é mais `addon_jogo` pago — o jogo fica **incluído** (ativar por flag/módulo ou liberar p/ todo presente ativo). Registrar pra ajustar o plano de backend.

---

# Fases (1↔11 = lacunas 1↔11)

### Fase 1 — Estrutura de cenas
- **Fazer:** quebrar a `GameScene` monolítica em **Boot → Preloader → MainMenu → Game → HUD (paralela) → Win/GameOver**.
- **Referência + coerência:** template oficial `phaserjs/template-vite-ts` usa exatamente Boot/Preloader/MainMenu/Game/GameOver + `public/assets`. ✅ Coerente. **Lacuna:** o oficial não tem HUD separada — adicionar `HudScene` rodando em paralelo (`scene.launch`) pra contador/conquistas não recriar a cada fase.
- **Arquivos:** `src/scenes/{Boot,Preloader,MainMenu,Game,Hud,Win}.ts`; `src/main.ts` registra a lista.

### Fase 2 — Pipeline de assets
- **Fazer:** `public/assets/` + **Preloader** carregando por um **manifesto** (`src/assets-manifest.ts`) — sprite-sheets/atlas/tilemap/áudio. Placeholders viram entradas do manifesto (trocar = substituir o arquivo, sem mexer no código).
- **Referência + coerência:** template oficial carrega de `public/assets` no Preloader; build copia pra `dist/assets`. ✅. **Lacuna:** definir formato (atlas vs sheets soltos) — recomendo **texture atlas** (1 PNG + JSON) pra performance no mobile; documentar specs (casa com a lista de arte).
- **Arquivos:** `public/assets/**`, `src/scenes/Preloader.ts`, `src/assets-manifest.ts`.

### Fase 3 — Nível data-driven (Tiled) + criação/gerador
- **Fazer:** carregar o nível de um **tilemap JSON do Tiled** (camadas: chão/plataformas, objetos: spawn, moedas, bandeira). MVP = **1 fase feita à mão**. Estruturar p/ um **gerador paramétrico** depois (fases variadas/por casal).
- **Referência + coerência:** Phaser+Tiled (GameDev Academy) p/ a parte data-driven ✅. **Gerador de mapas:** estudar como `FullScreenMario`/`umaim/Mario` fazem o **random map generator** (a *ideia*/algoritmo) e **re-implementar em Phaser** (NUNCA copiar código/assets). **Lacuna/decisão:** MVP usa **mapa fixo** (mais seguro); o gerador entra como fase posterior (maior risco). Coerente com "sem erros".
- **Arquivos:** `public/assets/levels/fase1.json` (Tiled), `src/level/loadLevel.ts`, (depois) `src/level/generator.ts`.

### Fase 4 — Câmera + mundo maior que a tela (movimento de cena)
- **Fazer:** mundo/`physics.world.bounds` largos; `camera.setBounds` + `camera.startFollow(player)`; fundo em **parallax** (camadas céu/colinas/arbustos da arte).
- **Referência + coerência:** câmera segue padrão Phaser (`startFollow`/`setBounds`) ✅. **Movimento de cena/scrolling:** estudar o scrolling do `FullScreenMario`/`umaim` (como avançam a tela) — re-implementar. **Lacuna:** **parallax** (a arte tem camadas) — usar `tileSprite` com `scrollFactor` por camada; planejar isto agora.
- **Arquivos:** `src/scenes/Game.ts` (câmera/bounds), `src/world/parallax.ts`.

### Fase 5 — Bridge de integração (estrutura agora, lógica na F2 da integração)
- **Fazer:** `src/bridge.ts`: lê config por **query string** (`?h=<link_hash>&u=<universo>`), expõe `enviarCompleto()` (stub de `postMessage`), e **tipos do contrato** (config in / evento out). Validação de origin embutida (allowlist).
- **Referência + coerência:** `postMessage` (MDN) — validar `origin`, `targetOrigin` explícito ✅. Padrão de **EventBus** do template oficial `phaserjs/template-react-ts` (como o jogo fala com o "fora") é boa referência. **Lacuna:** definir as **origins** (dev `localhost:3000`↔`5173`; prod `app.espacoamori.com`↔`jogo.espacoamori.com`) em env (`VITE_PARENT_ORIGIN`).
- **Arquivos:** `src/bridge.ts`, `.env`/`import.meta.env`.

### Fase 6 — Config central + tipos TS
- **Fazer:** `src/config.ts` (velocidades, gravidade, `totalMoedas`, alturas de pulo) e `src/types.ts` (LevelData, GameConfig da query, Conquista). Remover constantes mágicas das cenas.
- **Referência + coerência:** boa prática TS dos templates (config tipada) ✅. **Lacuna:** nenhuma relevante — é organização.
- **Arquivos:** `src/config.ts`, `src/types.ts`.

### Fase 7 — ESLint + Prettier
- **Fazer:** ESLint (TS) + Prettier no `love-game/`; **remover o `eslint-disable` solto** do `main.ts` (não há eslint hoje); script `lint`.
- **Referência + coerência:** o template ourcade já vem com ESLint/CI ✅. **Lacuna:** alinhar regras com o padrão do `valentine-nextjs` (consistência entre os dois repos).
- **Arquivos:** `.eslintrc`/`eslint.config.js`, `.prettierrc`, `package.json` (script).

### Fase 8 — Feel de platformer (pulo)
- **Fazer:** **pulo de altura variável** (segurar = mais alto), **coyote time** (~80–120ms após sair da borda), **jump buffer** (input alguns frames antes de tocar o chão).
- **Referência + coerência:** técnicas bem documentadas — Digitherium "Better Jumping" (Phaser), Ketra Games (coyote+buffer), Amphibian (tuning jumps). **SMB1/FullScreenMario** faz altura variável **reduzindo a gravidade enquanto o botão está pressionado** (referência clássica de feel). ✅ Coerente. **Lacuna:** ajustar pro **touch** (segurar o botão = pulo mais alto) — garantir que o input touch suporte "hold".
- **Arquivos:** `src/player/jump.ts` (ou no `Player`), `src/config.ts`.

### Fase 9 — Respawn / queda / checkpoint
- **Fazer:** mundo com buracos → cair = **volta ao último checkpoint** (sem game-over duro; é presente). Checkpoints simples (posições no tilemap).
- **Referência + coerência:** padrão de platformer (zona de morte abaixo do mundo + respawn) ✅. **Lacuna:** definir UX gentil (fade + reposiciona, sem "Game Over"); coerente com "presente, não desafio".
- **Arquivos:** `src/scenes/Game.ts`, checkpoints no Tiled (camada de objetos).

### Fase 10 — Touch responsivo
- **Fazer:** mostrar botões touch **só em dispositivos de toque** (`this.sys.game.device.input.touch`), reposicionar de forma responsiva, área de toque generosa; manter teclado no desktop.
- **Referência + coerência:** MDN mobile touch + plugins (`phaser-plugin-virtual-gamepad`) ✅. **Lacuna:** avaliar usar o **plugin** vs botões próprios — recomendo botões próprios simples (menos dependência), mas estudar o plugin pro feel.
- **Arquivos:** `src/ui/touchControls.ts`.

### Fase 11 — Animações + som (estrutura; conteúdo quando a arte/áudio chegarem)
- **Fazer:** `anims.create` por estado (idle/walk/jump/throw/encantar) lendo o atlas; SFX (pulo/moeda/vitória) + música loop. Enquanto não há arte, manter placeholders.
- **Referência + coerência:** Animation Manager do Phaser (padrão) ✅. **Lacuna:** depende da **lista de arte** (responsabilidade da usuária) e do áudio — estruturar agora, plugar quando chegar; não trava o build.
- **Arquivos:** `src/anims.ts`, `src/audio.ts`, `public/assets/{sprites,audio}`.

---

## Ordem de execução
Estruturais primeiro (**1 → 2 → 3 → 4 → 6 → 5 → 7**), depois jogabilidade (**8 → 9 → 10**), por fim **11** (quando arte/áudio existirem). Cada fase: implementar → `npm run build` verde → conferir contra a referência da fase.

## Verificação (por fase e final)
- Cada fase: `npm run build` (tsc + vite) verde; jogo roda no `npm run dev` (desktop) e responde no mobile.
- Final do refino: jogo com cenas, fase em Tiido rolável, pulo com feel, respawn, touch responsivo, bridge pronto (stub) — **base sólida pra F0/integração** sem refactor.

## Fora deste refino (vem depois)
- **F0/integração/backend** (CORS, `/api/jogo/conquistas`, gate, embed iframe, schema conquistas) — plano `ativacao-jogo-pacman.md`/`ativacao-jogo` (ajustar pro jogo **grátis**: gate deixa de ser add-on pago).
- **Gerador de mapas** procedural (fase 3 estendida).
- **Inimigos + "Coreação Encantado"**.

---

# Referências (todas — usadas e analisadas)

## A) USADAS (base de código, estrutura, técnica, integração, arte)

**Engine / base de código (código que vamos escrever em cima):**
- [Phaser — licença MIT](https://phaser.io/download/license) · [Phaser](https://phaser.io/) — **engine escolhida**.
- [phaserjs/template-vite-ts](https://github.com/phaserjs/template-vite-ts) (MIT) — **estrutura de cenas** (Boot/Preloader/MainMenu/Game/GameOver) e pipeline de assets (Fases 1–2).
- [phaserjs/template-react-ts](https://github.com/phaserjs/template-react-ts) (MIT) — padrão de **EventBus** game↔fora (Fase 5/bridge).
- [ourcade/sidescrolling-platformer-template-phaser3](https://github.com/ourcade/sidescrolling-platformer-template-phaser3) (MIT) — referência de estrutura de **platformer** + ESLint/CI (usa Matter; nós usamos Arcade).
- [miketona/Phaser3-platformer-game](https://github.com/miketona/Phaser3-platformer-game) (MIT, permite vender) — referência de platformer.

**Nível / Tiled / gerador (Fase 3):**
- [Platformer com Phaser + Tiled (GameDev Academy)](https://gamedevacademy.org/platformer-tutorial-with-phaser-and-tiled/).

**Feel de pulo (Fase 8):**
- [Digitherium — Phaser Platformer: Better Jumping](https://digitherium.com/blog/phaser-platformer-series-3-better-jumping/)
- [Ketra Games — Coyote Time & Jump Buffering](https://www.ketra-games.com/2021/08/coyote-time-and-jump-buffering.html)
- [Amphibian — Tuning the Jumps in my Phaser Platformer](https://thoughts.amphibian.com/2015/11/tuning-jumps-in-my-phaser-platformer.html)

**Integração / mobile (Fases 5, 10):**
- [MDN — Window.postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)
- [MDN — Mobile touch controls](https://developer.mozilla.org/en-US/docs/Games/Techniques/Control_mechanisms/Mobile_touch)
- [phaser-plugin-virtual-gamepad (ShawnHymel)](https://github.com/ShawnHymel/phaser-plugin-virtual-gamepad) · [phaser-virtual-joystick (npm)](https://www.npmjs.com/package/phaser-virtual-joystick)
- CORS Next.js (F0/integração, depois): docs Next.js `headers`/middleware/handler OPTIONS.

**Arte / assets (Fases 2, 11 — responsabilidade da usuária):**
- [Kenney.nl](https://kenney.nl/) (CC0, originais — seguro) · itch.io · OpenGameArt.
- Pixel-art: Aseprite / Piskel (custom) · Retro Diffusion / PixelLab (IA).

**Estudo de TÉCNICA — abrir o código pra entender pulo/movimento de cena/criação/gerador, mas NUNCA copiar código nem assets (IP/licença):**
- [jakecoffman/FullScreenMario](https://github.com/jakecoffman/FullScreenMario) — ⚠️ CC BY-NC-SA + assets Nintendo. **Só referência.**
- [umaim/Mario](https://github.com/umaim/Mario) — código MIT, **porém** GameStartr (engine legado) + assets Nintendo. **Só referência de técnica** (pulo, scrolling, criação de fase, random map generator).

## B) ANALISADAS e NÃO usadas (com motivo)

**Engines/bases descartadas:**
- **KAPLAY (ex-Kaboom)** — leve, mas menos robusto/escalável que Phaser → Phaser escolhido.
- **GameStartr / EightBittr** (motor do FSM/umaim) — legado/niche, não-Phaser → não adotar.
- **SourceCodester Mario clone** — licença murça + vanilla didático (sem mobile/integração).
- **FullScreenMario como CÓDIGO** — CC BY-NC-SA (não-comercial + Share-Alike viral) + IP Nintendo → proibido como base.
- **umaim/Mario como BASE** — MIT no código, mas GameStartr + assets Nintendo → só referência.

**Conceitos de jogo/experiência analisados e descartados:**
- **Pac-Man** (labirinto/coletar) — [Phaser "move like Pacman"](https://phaser.io/tutorials/coding-tips-005), [Pac-Man Dossier](https://www.gamedeveloper.com/design/the-pac-man-dossier), [ghost AI](https://pacman30thanniversary.net/pacman-ghost-movement-pattern/) → mudamos pra **platformer** (a arte é platformer).
- **Quiz "quanto você me conhece"** ([Gottman](https://www.gottman.com/how-well-do-you-know-your-partner/quiz/), [CoupleSuite](https://couplesuite.com/couple-tools/how-well-do-you-know-me-quiz/), [Ours](https://www.withours.com/couples-quiz/)) — **comum demais**.
- **Jogo da memória com fotos** ([Pinhole Press](https://www.pinholepress.com/heart-memory-game), [Shutterfly](https://www.shutterfly.com/t/memory-games/)) — **depende de fotos** (quebra pra quem tem poucas).
- **Escape room digital** ([The Enigmagram](https://theenigmagram.com/), [Wolf Escape Games](https://wolfescapegames.com/en-us)) — não escolhido (mas inspirou "coletar→liberar").
- **Scrollytelling cinematográfico** ([Awwwards Storytelling](https://www.awwwards.com/awwwards/collections/storytelling/)) — produção pesada / não é "jogo".
- **Visual novel / ficção interativa** ([Twine](https://twinery.org/), [Rosebud](https://lab.rosebud.ai/game-category/interactive-love-story-games), [SEELE](https://www.seeles.ai/features/create/interactive-story-maker), [StoryNight](https://www.storynight.io/learn/storynight-ai)) — não é platformer.
- **"Spotify Wrapped" gamificado** ([case study](https://thebrandhopper.com/brand/a-case-study-on-spotify-wrapped-the-storytelling-phenomenon/)) — a **linha do tempo já cobre** retrospectiva; concorrente (Lovepanda) já faz.
- **Arte generativa data-driven** ([Variable.io](https://variable.io/generative-and-data-art/), [Nordic APIs](https://nordicapis.com/6-inspiring-examples-of-data-driven-art/)) — não escolhido.
- **Journey/quest map** ([Journey Quest](https://store.steampowered.com/app/3667840/Journey_Quest/)) — não escolhido.
- **Narração por voz IA** ([ElevenLabs](https://elevenlabs.io/voice-library/storyteller-voices)) — opcional/futuro.

**Apps de casal (referência conceitual, não usados como produto):**
- [Paired](https://www.paired.com/) · [Couply](https://www.couply.io/) · UpLuv · Couple Game · [We're Not Really Strangers (3 níveis)](https://www.werenotreallystrangers.com/pages/how-to-play-core-game).

**Concorrentes BR de presente digital (contexto de mercado — nenhum tem jogo):**
- [TimelineLove](https://www.timelinelove.com/) · [DearYou](https://www.dearyou.com.br/) · [Lovepanda](https://lovepanda.co/) · [Gifft.me](https://gifft.me/pt/create/your-heart).

**Precedentes do conceito (validação — platformer de amor):**
- [Andy Latham — plataforma de pedido (Nintendo Life)](https://www.nintendolife.com/news/2015/04/video_travellers_tales_animator_proposes_to_girlfriend_via_his_own_mario-style_platformern) · [Mario Maker proposal (TIME)](https://time.com/4350578/mario-maker-proposal/).
- Pac-Man romântico só existe como **arte/cartão** (Etsy/Under Lucky Stars) — não jogo.
