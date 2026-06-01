import Phaser from 'phaser'
import { SpriteManifest } from './types'

/**
 * Registra as animações lendo as FAIXAS de frame do manifesto (gerado por
 * process_art.py). Chamado uma vez no Preloader; o AnimationManager é global (vale
 * em todas as cenas). As faixas vêm dos dados — regerar a arte não exige mexer aqui;
 * só o frameRate fica como tuning local.
 */
export function criarAnimacoes(scene: Phaser.Scene): void {
  const a = scene.anims
  if (a.exists('hero-idle')) return // já criadas

  const m = scene.cache.json.get('sprites:manifest') as SpriteManifest | undefined
  const faixa = (sheet: string, anim: string): { start: number; end: number } => {
    const r = m?.[sheet]?.anims[anim] ?? []
    return { start: r[0] ?? 0, end: r[1] ?? 0 }
  }
  const cria = (chave: string, sheet: string, anim: string, frameRate: number, repeat: number): void => {
    a.create({ key: chave, frames: a.generateFrameNumbers(sheet, faixa(sheet, anim)), frameRate, repeat })
  }

  cria('hero-idle', 'hero', 'idle', 3, -1)
  cria('hero-walk', 'hero', 'walk', 10, -1)
  cria('hero-jump', 'hero', 'jump', 8, 0)
  cria('hero-throw', 'hero', 'throw', 12, 0)
  cria('coin-spin', 'coin', 'default', 8, -1)
  cria('flag-wave', 'flag', 'default', 6, -1)
  cria('enemy-walk', 'enemy', 'default', 8, -1)
}
