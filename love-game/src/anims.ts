import Phaser from 'phaser'

/**
 * Registra todas as animações lendo os sprite-sheets processados (F11).
 * Chamado uma vez no Preloader; o AnimationManager é global (vale em todas as cenas).
 */
export function criarAnimacoes(scene: Phaser.Scene): void {
  const a = scene.anims
  if (a.exists('hero-idle')) return // já criadas

  a.create({ key: 'hero-idle', frames: a.generateFrameNumbers('hero', { start: 0, end: 1 }), frameRate: 3, repeat: -1 })
  a.create({ key: 'hero-walk', frames: a.generateFrameNumbers('hero', { start: 2, end: 5 }), frameRate: 10, repeat: -1 })
  a.create({ key: 'hero-jump', frames: a.generateFrameNumbers('hero', { start: 6, end: 9 }), frameRate: 8, repeat: 0 })
  a.create({ key: 'hero-throw', frames: a.generateFrameNumbers('hero', { start: 10, end: 13 }), frameRate: 12, repeat: 0 })

  a.create({ key: 'coin-spin', frames: a.generateFrameNumbers('coin', { start: 0, end: 3 }), frameRate: 8, repeat: -1 })
  a.create({ key: 'flag-wave', frames: a.generateFrameNumbers('flag', { start: 0, end: 2 }), frameRate: 6, repeat: -1 })
  a.create({ key: 'enemy-walk', frames: a.generateFrameNumbers('enemy', { start: 0, end: 4 }), frameRate: 8, repeat: -1 })
}
