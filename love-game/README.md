# Romantic Love Quest 🌹

Jogo de plataforma do amor — **app externo** embutido por `<iframe>` na experiência do Espaço AmOri. Desacoplado: se desligado, o app principal roda normal.

> **Regra de ouro deste projeto:** **nunca codar sem certeza.** Em dúvida, olhar os **repositórios de referência** abaixo (e, se faltar, pesquisar na web) **antes** de escrever código. Plano completo em `~/.claude/plans/atualize-o-plano-deixe-harmonic-dewdrop.md` (e cópia em `notas/PLANOS/` após sync).

## Stack
- **Phaser 3** + **TypeScript** + **Vite** (base MIT — comercial OK).
- Arte/nome **originais** (nunca Mario/Nintendo nem Pac-Man/Bandai).

## Rodar
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc --noEmit + vite build → dist/ (estático)
```

## Estado atual (F1 — scaffold)
Esqueleto jogável com **placeholders** (retângulos/círculos): andar/pular (setas/espaço) + coletar 5 Moedas do Amor → "experiência liberada". Falta: arte real, mobile (touch), integração (postMessage/API), inimigos + habilidade.

## Próximas fases
- **F2 — Integração:** lê `GET /api/jogo/estado?link_hash=`; ao vencer, `window.parent.postMessage({type:'jogo:completo'}, PARENT_ORIGIN)`; grava `PATCH /api/jogo/progresso` + conquistas.
- **F3 — Mecânica + mobile:** mapa em Tiled, controles touch (D-pad + botão pular), feel do pulo.
- **F4 — Embed:** iframe na experiência atrás do gate `addon_jogo`.
- **F5 — Inimigos Apaixonados + "Coreação Encantado"** + fases/temas por universo.

## Repositórios de REFERÊNCIA (consultar quando em dúvida)
**Base (MIT — pode reusar código):**
- https://github.com/ourcade/sidescrolling-platformer-template-phaser3
- https://github.com/miketona/Phaser3-platformer-game
- https://github.com/phaserjs/template-vite-ts
- https://github.com/yandeu/phaser-project-template
- Licença Phaser (MIT): https://phaser.io/download/license

**Mecânica/level (só estudar — NÃO copiar código):**
- FullScreenMario (CC BY-NC-SA + IP Nintendo → não usar): https://github.com/jakecoffman/FullScreenMario
- Plataforma com Phaser + Tiled: https://gamedevacademy.org/platformer-tutorial-with-phaser-and-tiled/

**Mobile (touch):**
- Virtual gamepad: https://github.com/ShawnHymel/phaser-plugin-virtual-gamepad
- Virtual joystick: https://www.npmjs.com/package/phaser-virtual-joystick

**Integração:**
- postMessage (MDN): https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage

## Arte necessária
Ver a **lista de arte** no plano (seção 4) — responsabilidade da criação é da usuária. Enquanto não chega, o jogo usa placeholders (não trava o build).
