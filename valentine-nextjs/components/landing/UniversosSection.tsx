'use client'

import { useState } from 'react'
import SectionTitle from '@/components/ui/SectionTitle'
import Button from '@/components/ui/Button'

const UNIVERSOS = [
  {
    emoji: '🎬',
    nome: 'Histórias',
    desc: 'Para casais que vivem histórias dignas de cena.',
    cor: '#8B2252',
    frase: 'Toda história de amor merece uma cena inesquecível.',
  },
  {
    emoji: '🎮',
    nome: 'Gamer',
    desc: 'Para dois jogadores vivendo a mesma fase.',
    cor: '#6B21A8',
    frase: 'Fase especial desbloqueada: o universo de vocês.',
  },
  {
    emoji: '🔮',
    nome: 'Astros',
    desc: 'Para amores que parecem escritos nas estrelas.',
    cor: '#4C1D95',
    frase: 'O céu também guarda sinais sobre a história de vocês.',
  },
  {
    emoji: '✈️',
    nome: 'Viagem',
    desc: 'Para quem transforma lugares em lembranças.',
    cor: '#1E3A5F',
    frase: 'Cada memória é um destino dentro da história de vocês.',
  },
  {
    emoji: '⚽',
    nome: 'Futebol',
    desc: 'Para casais que jogam juntos dentro e fora de campo.',
    cor: '#14532D',
    frase: 'Hoje o amor de vocês entra em campo.',
  },
  {
    emoji: '🎵',
    nome: 'Música',
    desc: 'Para casais que têm uma trilha sonora só deles.',
    cor: '#7E1D5F',
    frase: 'Toda conexão tem uma trilha sonora.',
  },
  {
    emoji: '💪',
    nome: 'Evolução',
    desc: 'Para quem constrói amor com foco e constância.',
    cor: '#374151',
    frase: 'Relacionamento também é constância, cuidado e evolução.',
  },
  {
    emoji: '🐾',
    nome: 'Pet & Lar',
    desc: 'Para histórias que também têm patinhas.',
    cor: '#78350F',
    frase: 'Alguns amores têm quatro patas orbitando junto.',
  },
  {
    emoji: '🍥',
    nome: 'Anime',
    desc: 'Para casais que compartilham mundos de fantasia.',
    cor: '#831843',
    frase: 'Toda grande história tem um arco que só vocês dois entendem.',
  },
  {
    emoji: '🏎️',
    nome: 'Motores',
    desc: 'Para quem sente o coração acelerar junto.',
    cor: '#7F1D1D',
    frase: 'Essa história tem velocidade e coração ao mesmo tempo.',
  },
  {
    emoji: '🌾',
    nome: 'Agro',
    desc: 'Para amores com raiz e cheiro de terra.',
    cor: '#365314',
    frase: 'O amor que cresce devagar é o que dura mais.',
  },
  {
    emoji: '🤍',
    nome: 'Fé',
    desc: 'Para casais que caminham juntos e acreditam em algo maior.',
    cor: '#44403C',
    frase: 'Alguns encontros são maiores do que a gente consegue explicar.',
  },
]

export default function UniversosSection() {
  const [hovered, setHovered] = useState<number | null>(null)

  return (
    <section className="py-section px-6 md:px-12" id="universos">
      <div className="max-w-container mx-auto">
        <SectionTitle
          title="O universo de vocês"
          subtitle="Cada casal tem uma identidade. O produto inteiro se adapta a ela — cores, linguagem, nome das seções e o Ori. São 12 universos."
          decorator="stars"
          className="mb-12"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mt-12">
          {UNIVERSOS.map((u, i) => (
            <div
              key={i}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className="relative rounded-2xl p-5 cursor-default transition-all duration-300"
              style={{
                background:
                  hovered === i
                    ? `${u.cor}33`
                    : 'rgba(255,255,255,0.04)',
                border: `1px solid ${hovered === i ? u.cor + '88' : 'rgba(255,255,255,0.08)'}`,
                transform: hovered === i ? 'translateY(-4px)' : 'none',
                boxShadow: hovered === i ? `0 8px 32px ${u.cor}44` : 'none',
              }}
            >
              <span
                className="block text-4xl mb-3 transition-transform duration-300"
                style={{ transform: hovered === i ? 'scale(1.15)' : 'scale(1)' }}
              >
                {u.emoji}
              </span>
              <p className="text-white font-semibold text-sm mb-1">{u.nome}</p>
              <p className="text-white/50 text-xs leading-relaxed">{u.desc}</p>
              {hovered === i && (
                <p
                  className="mt-3 text-xs italic"
                  style={{ color: u.cor === '#44403C' ? '#D4A853' : '#FF8FAB' }}
                >
                  &ldquo;{u.frase}&rdquo;
                </p>
              )}
            </div>
          ))}
        </div>

        <div
          className="mt-12 rounded-2xl p-8 border border-white/8"
          style={{ background: 'rgba(255,255,255,0.04)' }}
        >
          <p className="text-white/80 font-semibold text-center mb-2">Não é só visual.</p>
          <p className="text-white/50 text-sm text-center max-w-lg mx-auto">
            Cada universo muda os nomes, as frases e a linguagem da experiência inteira. No
            universo Gamer, o contador vira &ldquo;Tempo de campanha&rdquo;. No Cinema, a galeria
            vira &ldquo;Cenas da nossa história&rdquo;.
          </p>
        </div>

        <div className="text-center mt-10">
          <Button variant="gold" size="lg" href="/criar">
            Criar minha surpresa
          </Button>
          <p className="text-white/40 font-body text-xs mt-3">Você escolhe o universo. Ori cuida do resto.</p>
        </div>
      </div>
    </section>
  )
}
