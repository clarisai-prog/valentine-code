import Phaser from 'phaser'
import { LevelData, Vec2 } from '../types'

export interface LoadedLevel {
  readonly plataformas: Phaser.Physics.Arcade.StaticGroup
  readonly moedas: Phaser.Physics.Arcade.Group
  readonly flag: Phaser.Types.Physics.Arcade.SpriteWithStaticBody
  readonly total: number
}

function isVec2(v: unknown): v is Vec2 {
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof (v as Vec2).x === 'number' &&
    typeof (v as Vec2).y === 'number'
  )
}

/** Valida o JSON do nível em runtime (vem de fora — nunca confiar cegamente). */
export function isLevelData(d: unknown): d is LevelData {
  if (typeof d !== 'object' || d === null) return false
  const l = d as LevelData
  return (
    typeof l.id === 'string' &&
    typeof l.world === 'object' &&
    l.world !== null &&
    typeof l.world.width === 'number' &&
    typeof l.world.height === 'number' &&
    isVec2(l.spawn) &&
    Array.isArray(l.platforms) &&
    Array.isArray(l.coins) &&
    l.coins.every(isVec2) &&
    isVec2(l.flag)
  )
}

/**
 * Constrói o nível (plataformas, moedas, bandeira) a partir de dados validados.
 * A geometria é declarativa (JSON) — o gerador paramétrico da F3 estendida produz
 * o mesmo formato. Cada segmento repete o tile pela largura da própria textura,
 * então a troca de arte (32×32 etc.) não exige mexer aqui.
 */
export function buildLevel(scene: Phaser.Scene, data: LevelData): LoadedLevel {
  scene.physics.world.setBounds(0, 0, data.world.width, data.world.height)
  // Sem colisão no limite inferior → buracos no chão deixam o player cair (F9).
  scene.physics.world.setBoundsCollision(true, true, true, false)

  const plataformas = scene.physics.add.staticGroup()
  for (const seg of data.platforms) {
    const texture = seg.texture ?? 'chao'
    const tileW = (scene.textures.get(texture).getSourceImage() as HTMLImageElement).width
    const n = seg.tiles ?? 1
    for (let i = 0; i < n; i++) {
      const t = plataformas.create(seg.x + i * tileW, seg.y, texture) as Phaser.Physics.Arcade.Sprite
      // Espelha tiles alternados p/ quebrar a repetição mecânica do chão (variedade barata).
      if (i % 2 === 1) t.setFlipX(true)
    }
  }

  const moedas = scene.physics.add.group()
  for (const c of data.coins) {
    const m = moedas.create(c.x, c.y, 'coin') as Phaser.Types.Physics.Arcade.SpriteWithDynamicBody
    m.body.setAllowGravity(false)
    m.play('coin-spin')
  }

  const flag = scene.physics.add.staticSprite(data.flag.x, data.flag.y, 'flag')
  flag.play('flag-wave')

  return { plataformas, moedas, flag, total: data.coins.length }
}
