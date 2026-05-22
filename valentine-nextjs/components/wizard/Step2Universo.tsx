'use client'

import WizardShell from './WizardShell'
import type { WizardData, UniversoId } from '@/hooks/useWizard'
import { UNIVERSOS, UNIVERSO_IDS } from '@/lib/universos'
import { cn } from '@/lib/utils'

interface Props {
  data: WizardData
  update: (patch: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
  onSaveDraft?: () => void
  saving?: boolean
}

const PERSONALIDADES = [
  'Romântico(a)', 'Engraçado(a)', 'Protetor(a)', 'Aventureiro(a)',
  'Calmo(a)', 'Intenso(a)', 'Carinhoso(a)', 'Parceiro(a)',
]

const HOBBIES_PRINCIPAIS = [
  { id: 'futebol', label: '⚽ Futebol', drill: 'time_futebol', drillLabel: 'Qual time?' },
  { id: 'pet', label: '🐾 Pet', drill: 'nome_pet', drillLabel: 'Nome do pet?' },
  { id: 'gamer', label: '🎮 Games', drill: 'jogo_favorito', drillLabel: 'Jogo favorito?' },
  { id: 'anime', label: '🎌 Anime', drill: 'anime_favorito', drillLabel: 'Anime favorito?' },
  { id: 'motores', label: '🏎 Motores', drill: 'veiculo', drillLabel: 'Veículo dos sonhos?' },
  { id: 'historias', label: '📚 Livros', drill: 'titulo_livro', drillLabel: 'Livro favorito?' },
  { id: 'evolucao', label: '💪 Evolução', drill: null, drillLabel: null },
  { id: 'viagem', label: '✈️ Viagem', drill: 'lugar_viagem', drillLabel: 'Lugar dos sonhos?' },
  { id: 'musica', label: '🎵 Música', drill: 'artista_musical', drillLabel: 'Artista favorito?' },
  { id: 'fe', label: '🙏 Fé', drill: null, drillLabel: null },
  { id: 'astros', label: '⭐ Astros', drill: null, drillLabel: null },
  { id: 'agro', label: '🌾 Campo/Agro', drill: null, drillLabel: null },
]

export default function Step2Universo({ data, update, onNext, onBack, onSaveDraft, saving }: Props) {
  const valid = data.config_universo.universo_principal !== ''

  function togglePersonalidade(p: string) {
    const list = data.metadados_casal.personalidades
    const next = list.includes(p) ? list.filter((x) => x !== p) : [...list, p]
    update({ metadados_casal: { ...data.metadados_casal, personalidades: next } })
  }

  function toggleHobby(id: string) {
    const list = data.metadados_casal.hobbies
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
    update({ metadados_casal: { ...data.metadados_casal, hobbies: next } })
  }

  function setDrillDown(key: string, val: string) {
    update({ metadados_casal: { ...data.metadados_casal, [key]: val } })
  }

  function selectUniverso(id: UniversoId) {
    update({ config_universo: { ...data.config_universo, universo_principal: id } })
  }

  function toggleSecundario(id: UniversoId) {
    if (id === data.config_universo.universo_principal) return
    const list = data.config_universo.universos_secundarios
    const next = list.includes(id)
      ? list.filter((x) => x !== id)
      : list.length < 3 ? [...list, id] : list
    update({ config_universo: { ...data.config_universo, universos_secundarios: next } })
  }

  const universoAtual = data.config_universo.universo_principal
    ? UNIVERSOS[data.config_universo.universo_principal]
    : null

  return (
    <WizardShell
      step={2}
      totalSteps={6}
      oriMessage="Agora me diz: qual é o universo de vocês? Cada casal tem o seu."
      onNext={onNext}
      onBack={onBack}
      onSaveDraft={onSaveDraft}
      nextDisabled={!valid}
      saving={saving}
    >
      <h2 className="text-xl font-bold text-white mb-6">O universo de vocês</h2>

      <div className="space-y-8">
        {/* Personalidades */}
        <div>
          <p className="text-sm text-white/60 mb-3">Como vocês são juntos?</p>
          <div className="flex flex-wrap gap-2">
            {PERSONALIDADES.map((p) => (
              <button
                key={p}
                onClick={() => togglePersonalidade(p)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm transition',
                  data.metadados_casal.personalidades.includes(p)
                    ? 'bg-pink-500 text-white'
                    : 'bg-white/5 text-white/50 hover:bg-white/10'
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Hobbies */}
        <div>
          <p className="text-sm text-white/60 mb-3">
            Interesses e hobbies{' '}
            <span className="text-white/30">(selecione todos que combinam)</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {HOBBIES_PRINCIPAIS.map((h) => (
              <button
                key={h.id}
                onClick={() => toggleHobby(h.id)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm transition',
                  data.metadados_casal.hobbies.includes(h.id)
                    ? 'bg-purple-500 text-white'
                    : 'bg-white/5 text-white/50 hover:bg-white/10'
                )}
              >
                {h.label}
              </button>
            ))}
          </div>

          {/* Drill-downs */}
          {HOBBIES_PRINCIPAIS
            .filter((h) => h.drill && data.metadados_casal.hobbies.includes(h.id))
            .map((h) => (
              <div key={h.id} className="mt-3">
                <input
                  type="text"
                  placeholder={h.drillLabel!}
                  maxLength={100}
                  value={(data.metadados_casal as Record<string, unknown>)[h.drill!] as string ?? ''}
                  onChange={(e) => setDrillDown(h.drill!, e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-purple-500/60 transition"
                />
              </div>
            ))}
        </div>

        {/* Universo principal */}
        <div>
          <p className="text-sm text-white/60 mb-1">
            Universo principal *{' '}
            <span className="text-white/30">(define o visual e tema da experiência)</span>
          </p>
          {universoAtual && (
            <p className="text-xs text-pink-400 mb-3">✓ {universoAtual.nome}</p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {(UNIVERSO_IDS as UniversoId[]).map((id) => {
              const u = UNIVERSOS[id]
              const isPrincipal = data.config_universo.universo_principal === id
              const isSecundario = data.config_universo.universos_secundarios.includes(id)
              return (
                <button
                  key={id}
                  onClick={() => selectUniverso(id)}
                  className={cn(
                    'flex flex-col items-center gap-1 p-3 rounded-xl border transition text-xs',
                    isPrincipal
                      ? 'border-pink-500 bg-pink-500/10 text-white'
                      : isSecundario
                        ? 'border-purple-400/40 bg-purple-400/5 text-white/70'
                        : 'border-white/10 bg-white/5 text-white/50 hover:bg-white/10'
                  )}
                >
                  <span className="text-xl">{u.emoji}</span>
                  <span>{u.nome}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Universos secundários */}
        {data.config_universo.universo_principal && (
          <div>
            <p className="text-sm text-white/60 mb-2">
              Universos secundários{' '}
              <span className="text-white/30">(até 3, opcionais)</span>
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(UNIVERSO_IDS as UniversoId[])
                .filter((id) => id !== data.config_universo.universo_principal)
                .map((id) => {
                  const u = UNIVERSOS[id]
                  const selected = data.config_universo.universos_secundarios.includes(id)
                  return (
                    <button
                      key={id}
                      onClick={() => toggleSecundario(id)}
                      className={cn(
                        'flex flex-col items-center gap-1 p-2 rounded-xl border transition text-xs',
                        selected
                          ? 'border-purple-400/60 bg-purple-400/10 text-white/80'
                          : 'border-white/10 bg-white/5 text-white/40 hover:bg-white/10'
                      )}
                    >
                      <span className="text-lg">{u.emoji}</span>
                      <span>{u.nome}</span>
                    </button>
                  )
                })}
            </div>
          </div>
        )}
      </div>
    </WizardShell>
  )
}
