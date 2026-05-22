'use client'

import { useEffect, useRef } from 'react'

// Fragmentos de carta por universo (nível 1 e nível 2)
const FRAGMENTOS: Record<string, [string, string]> = {
  viagem:    ['Toda grande aventura começa com o primeiro passo...', 'Com o tempo, a jornada deixou de ser sobre lugares...'],
  historias: ['Algumas histórias começam sem roteiro...', 'Cada cena vivida foi se tornando...'],
  gamer:     ['No início parecia só mais uma partida...', 'Com cada fase superada juntos...'],
  musica:    ['Toda boa música tem um momento que te pega...', 'Com o tempo, essa melodia foi ganhando...'],
  evolucao:  ['Todo progresso começa com um passo fora da zona de conforto...', 'A maior evolução não foi física...'],
  futebol:   ['Todo grande time começa com dois jogadores que confiam um no outro...', 'Com o tempo, aprendi que o melhor placar...'],
  pet:       ['Lar é onde a gente se sente em paz...', 'Com o tempo, esse lar foi ganhando...'],
  astros:    ['Alguns encontros o universo planeja com antecedência...', 'Os astros não erram quando alinham...'],
  anime:     ['Todo protagonista tem uma história que começa pequena...', 'Com cada arco superado...'],
  motores:   ['As melhores estradas não estão no mapa...', 'Com cada curva, a estrada foi ficando...'],
  agro:      ['Toda boa colheita começa com uma semente plantada com fé...', 'Com o tempo, essa raiz foi crescendo...'],
  fe:        ['Algumas bênçãos chegam antes de a gente entender...', 'Com o tempo, entendi que essa história...'],
}

interface Props {
  universo: string
  nivelInicial: number
  onNivelCompleto: (nivel: number) => void
}

const CORES_UNIVERSO: Record<string, { bg: string; plataforma: string; player: string; portal: string }> = {
  viagem:    { bg: '#0a1628', plataforma: '#1e4976', player: '#3b82f6', portal: '#fbbf24' },
  historias: { bg: '#1a0a1e', plataforma: '#6b2d82', player: '#a855f7', portal: '#f472b6' },
  gamer:     { bg: '#0d1f0d', plataforma: '#1a5c1a', player: '#22c55e', portal: '#a3e635' },
  musica:    { bg: '#1a0d1a', plataforma: '#7c2d7c', player: '#d946ef', portal: '#f0abfc' },
  evolucao:  { bg: '#0d1a0d', plataforma: '#1f5c1f', player: '#16a34a', portal: '#86efac' },
  futebol:   { bg: '#0d1a0d', plataforma: '#166534', player: '#15803d', portal: '#4ade80' },
  pet:       { bg: '#1a100a', plataforma: '#7c4d1a', player: '#f97316', portal: '#fde68a' },
  astros:    { bg: '#070714', plataforma: '#1e1e5c', player: '#818cf8', portal: '#e0e7ff' },
  anime:     { bg: '#1a0a0a', plataforma: '#7c1a1a', player: '#ef4444', portal: '#fca5a5' },
  motores:   { bg: '#0d0d0d', plataforma: '#3d3d3d', player: '#71717a', portal: '#f4f4f5' },
  agro:      { bg: '#0f1a07', plataforma: '#3d5c14', player: '#84cc16', portal: '#d9f99d' },
  fe:        { bg: '#14100a', plataforma: '#7c5c1a', player: '#f59e0b', portal: '#fef3c7' },
}

export default function JogoCanvas({ universo, nivelInicial, onNivelCompleto }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<unknown>(null)

  useEffect(() => {
    if (!containerRef.current) return
    if (gameRef.current) return

    const cores = CORES_UNIVERSO[universo] ?? CORES_UNIVERSO.historias
    const fragmentos = FRAGMENTOS[universo] ?? FRAGMENTOS.historias

    let currentNivel = nivelInicial + 1
    if (currentNivel > 3) currentNivel = 3

    import('phaser').then((Phaser) => {
      const W = containerRef.current!.clientWidth || 360
      const H = 500

      class CenaJogo extends Phaser.Scene {
        private player!: Phaser.GameObjects.Rectangle
        private plataformas!: Phaser.Physics.Arcade.StaticGroup
        private portal!: Phaser.GameObjects.Rectangle
        private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
        private podePular = true
        private concluido = false
        private nivel: number
        private fragmentoTexto!: Phaser.GameObjects.Text

        constructor() {
          super({ key: 'CenaJogo' })
          this.nivel = currentNivel
        }

        create() {
          const bg = this.add.rectangle(W / 2, H / 2, W, H, parseInt(cores.bg.replace('#', '0x')))
          bg.setDepth(0)

          // Fragamento de carta flutuando no topo
          const fraseIdx = this.nivel === 3 ? 1 : 0
          const frase = fragmentos[fraseIdx]
          this.fragmentoTexto = this.add.text(W / 2, 30, `"${frase}"`, {
            fontSize: '10px',
            color: '#ffffff60',
            wordWrap: { width: W - 40 },
            align: 'center',
          }).setOrigin(0.5, 0).setDepth(2)

          // Plataformas
          this.plataformas = this.physics.add.staticGroup()

          const cor = parseInt(cores.plataforma.replace('#', '0x'))

          // Chão
          const chao = this.add.rectangle(W / 2, H - 15, W, 30, cor)
          this.physics.add.existing(chao, true)
          this.plataformas.add(chao)

          // Plataformas escalonadas por nível
          const alturasBase = [
            [{ x: W * 0.3, y: H - 120, w: 100 }, { x: W * 0.7, y: H - 200, w: 80 }],
            [{ x: W * 0.25, y: H - 110, w: 90 }, { x: W * 0.6, y: H - 200, w: 80 }, { x: W * 0.35, y: H - 290, w: 70 }],
            [{ x: W * 0.2, y: H - 100, w: 80 }, { x: W * 0.55, y: H - 190, w: 70 }, { x: W * 0.3, y: H - 280, w: 70 }, { x: W * 0.65, y: H - 360, w: 80 }],
          ]
          const layout = alturasBase[Math.min(this.nivel - 1, 2)]
          layout.forEach(({ x, y, w }) => {
            const plat = this.add.rectangle(x, y, w, 14, cor)
            this.physics.add.existing(plat, true)
            this.plataformas.add(plat)
          })

          // Portal (no topo)
          const ultimaPlat = layout[layout.length - 1]
          const portalCor = parseInt(cores.portal.replace('#', '0x'))
          this.portal = this.add.rectangle(ultimaPlat.x, ultimaPlat.y - 40, 32, 48, portalCor, 0.8)
          this.portal.setDepth(1)
          this.add.text(ultimaPlat.x, ultimaPlat.y - 60, '✦', {
            fontSize: '12px',
            color: cores.portal,
          }).setOrigin(0.5).setDepth(2)

          // Player
          const playerCor = parseInt(cores.player.replace('#', '0x'))
          this.player = this.add.rectangle(40, H - 80, 24, 32, playerCor)
          this.player.setDepth(3)
          this.physics.add.existing(this.player)
          const body = this.player.body as Phaser.Physics.Arcade.Body
          body.setCollideWorldBounds(true)

          this.physics.add.collider(this.player, this.plataformas)

          // Input
          this.cursors = this.input.keyboard!.createCursorKeys()

          // Toque — tap para pular
          this.input.on('pointerdown', () => {
            if (this.podePular && !this.concluido) {
              (this.player.body as Phaser.Physics.Arcade.Body).setVelocityY(-420)
              this.podePular = false
            }
          })
        }

        update() {
          if (this.concluido) return

          const body = this.player.body as Phaser.Physics.Arcade.Body

          // Movimento horizontal automático (auto-runner)
          body.setVelocityX(120)

          // Pulo com seta cima ou espaço
          if ((this.cursors.up.isDown || this.cursors.space.isDown) && this.podePular) {
            body.setVelocityY(-420)
            this.podePular = false
          }

          // Detecta no chão
          if (body.blocked.down) {
            this.podePular = true
          }

          // Wrap horizontal
          if (this.player.x > W + 20) {
            this.player.setX(0)
          }

          // Chegou ao portal
          const dx = Math.abs(this.player.x - this.portal.x)
          const dy = Math.abs(this.player.y - this.portal.y)
          if (dx < 30 && dy < 40) {
            this.concluido = true
            body.setVelocity(0, 0)
            this.tweens.add({
              targets: [this.player, this.portal],
              alpha: 0,
              duration: 600,
              onComplete: () => {
                onNivelCompleto(this.nivel)
              },
            })
          }
        }
      }

      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        width: W,
        height: H,
        backgroundColor: cores.bg,
        parent: containerRef.current!,
        physics: {
          default: 'arcade',
          arcade: { gravity: { x: 0, y: 600 }, debug: false },
        },
        scene: CenaJogo,
        render: { antialias: false },
      }

      gameRef.current = new Phaser.Game(config)
    })

    return () => {
      if (gameRef.current) {
        (gameRef.current as { destroy: (v: boolean) => void }).destroy(true)
        gameRef.current = null
      }
    }
  }, [universo, nivelInicial, onNivelCompleto])

  return (
    <div
      ref={containerRef}
      className="w-full rounded-2xl overflow-hidden"
      style={{ height: 500, touchAction: 'none' }}
    />
  )
}
