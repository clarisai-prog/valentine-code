import Phaser from 'phaser'
import { Boot } from './scenes/Boot'
import { Preloader } from './scenes/Preloader'
import { MainMenu } from './scenes/MainMenu'
import { Game } from './scenes/Game'
import { Hud } from './scenes/Hud'
import { Win } from './scenes/Win'
import { GAME } from './config'
import { Bridge } from './bridge'
import { AchievementManager } from './managers/AchievementManager'

// Romantic Love Quest — config do jogo.
// Resolução fixa 960x540 (16:9) com FIT → escala pra qualquer tela (mobile/iframe).
// Só a 1ª cena (Boot) inicia sozinha; as demais são acionadas por start/launch.
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#7ec0ee',
  // Pixel-art nítido: sem antialias e arredondando pixels, os sprites não borram
  // ao serem escalados pelo Scale.FIT (essencial p/ a arte pixelada).
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME.width,
    height: GAME.height,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: GAME.gravityY }, debug: false },
  },
  scene: [Boot, Preloader, MainMenu, Game, Hud, Win],
}

// Listeners do EventBus que vivem fora das cenas (composition root): conquistas
// (persistência) e bridge (postMessage ao app pai). Ambos escutam o bus para sempre.
new AchievementManager()
new Bridge()

new Phaser.Game(config)
