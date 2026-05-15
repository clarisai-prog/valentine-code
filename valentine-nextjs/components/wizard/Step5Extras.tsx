'use client'

import { WizardData } from '@/hooks/useWizard'
import WizardShell from './WizardShell'

interface Props {
  data: WizardData
  update: (p: Partial<WizardData>) => void
  onNext: () => void
  onBack: () => void
}

const DEFAULT_QUESTIONS = [
  {
    id: 'q1',
    question: 'Qual é o nosso lugar favorito?',
    options: [
      { emoji: '🏖️', label: 'Praia' },
      { emoji: '🏔️', label: 'Montanha' },
      { emoji: '🏠', label: 'Em casa' },
      { emoji: '☕', label: 'Café' },
    ],
  },
  {
    id: 'q2',
    question: 'Como você me descreveria?',
    options: [
      { emoji: '🥰', label: 'Carinhoso(a)' },
      { emoji: '😂', label: 'Engraçado(a)' },
      { emoji: '🧠', label: 'Inteligente' },
      { emoji: '✨', label: 'Especial' },
    ],
  },
]

export default function Step5Extras({ data, update, onNext, onBack }: Props) {
  const { sections: ex } = data

  function updateEx(patch: Partial<WizardData['sections']>) {
    update({ sections: { ...ex, ...patch } })
  }

  return (
    <WizardShell
      step={5} totalSteps={6}
      title="Seções extras ✨"
      subtitle="Ative o que quiser adicionar na experiência."
      onBack={onBack}
      onNext={onNext}
    >
      <div className="flex flex-col gap-6">

        {/* Harmonia */}
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-white font-medium">💞 Medidor de Compatibilidade</p>
              <p className="text-white/40 text-xs">Exibe % de harmonia entre vocês</p>
            </div>
            <button
              onClick={() => updateEx({ harmonyMeter: !ex.harmonyMeter })}
              className={`w-12 h-6 rounded-full transition ${
                ex.harmonyMeter ? 'bg-pink-500' : 'bg-white/20'
              }`}
            />
          </div>
          {ex.harmonyMeter && (
            <div>
              <label className="text-white/50 text-xs mb-1 block">Percentual: {ex.harmonyPercent}%</label>
              <input
                type="range" min={1} max={100} step={1}
                value={ex.harmonyPercent}
                onChange={(e) => updateEx({ harmonyPercent: Number(e.target.value) })}
                className="w-full accent-pink-500"
              />
            </div>
          )}
        </div>

        {/* Proposta Sim/Não */}
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-white font-medium">💍 Proposta Sim/Não</p>
              <p className="text-white/40 text-xs">Botão &quot;Não&quot; que foge do cursor</p>
            </div>
            <button
              onClick={() => updateEx({ yesNo: !ex.yesNo })}
              className={`w-12 h-6 rounded-full transition ${
                ex.yesNo ? 'bg-pink-500' : 'bg-white/20'
              }`}
            />
          </div>
          {ex.yesNo && (
            <div className="flex flex-col gap-2">
              <input
                className="w-full bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-400"
                placeholder="Pergunta (ex: Quer ser minha namorada?)"
                maxLength={200}
                value={ex.yesNoQuestion}
                onChange={(e) => updateEx({ yesNoQuestion: e.target.value })}
              />
              <input
                className="w-full bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-400"
                placeholder="Subtítulo (opcional)"
                maxLength={200}
                value={ex.yesNoSubtitle}
                onChange={(e) => updateEx({ yesNoSubtitle: e.target.value })}
              />
            </div>
          )}
        </div>

        {/* Quiz */}
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">🧡 Quiz do Amor</p>
              <p className="text-white/40 text-xs">2 perguntas prontas para personalizar</p>
            </div>
            <button
              onClick={() => updateEx({
                quiz: !ex.quiz,
                quizQuestions: !ex.quiz ? DEFAULT_QUESTIONS : [],
              })}
              className={`w-12 h-6 rounded-full transition ${
                ex.quiz ? 'bg-pink-500' : 'bg-white/20'
              }`}
            />
          </div>
          {ex.quiz && (
            <p className="text-white/40 text-xs mt-2">
              {ex.quizQuestions.length} perguntas configuradas
            </p>
          )}
        </div>

        <p className="text-white/30 text-xs uppercase tracking-widest pt-2">
          Requerem data do relacionamento
        </p>

        {/* Contador ao vivo */}
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">⏱ Contador ao Vivo</p>
              <p className="text-white/40 text-xs">Anos, meses, dias, horas, minutos e segundos</p>
            </div>
            <button
              onClick={() => updateEx({ timer: !ex.timer })}
              className={`w-12 h-6 rounded-full transition ${
                ex.timer ? 'bg-pink-500' : 'bg-white/20'
              }`}
            />
          </div>
        </div>

        {/* Wrapped */}
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">🎵 Retrospectiva do Casal</p>
              <p className="text-white/40 text-xs">Estatísticas animadas estilo Spotify Wrapped</p>
            </div>
            <button
              onClick={() => updateEx({ coupleWrapped: !ex.coupleWrapped })}
              className={`w-12 h-6 rounded-full transition ${
                ex.coupleWrapped ? 'bg-pink-500' : 'bg-white/20'
              }`}
            />
          </div>
        </div>

        {/* Conquistas */}
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">🏆 Conquistas Desbloqueadas</p>
              <p className="text-white/40 text-xs">Marcos do relacionamento como conquistas de jogo</p>
            </div>
            <button
              onClick={() => updateEx({ achievements: !ex.achievements })}
              className={`w-12 h-6 rounded-full transition ${
                ex.achievements ? 'bg-pink-500' : 'bg-white/20'
              }`}
            />
          </div>
        </div>

        {/* Curiosidades */}
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">🔮 Curiosidades sobre Vocês</p>
              <p className="text-white/40 text-xs">Fase da lua, estação do ano, dias totais e mais</p>
            </div>
            <button
              onClick={() => updateEx({ curiosities: !ex.curiosities })}
              className={`w-12 h-6 rounded-full transition ${
                ex.curiosities ? 'bg-pink-500' : 'bg-white/20'
              }`}
            />
          </div>
        </div>

        {/* Linha do Tempo */}
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">📖 Linha do Tempo</p>
              <p className="text-white/40 text-xs">Momentos importantes da história de vocês</p>
            </div>
            <button
              onClick={() => updateEx({ timeline: !ex.timeline })}
              className={`w-12 h-6 rounded-full transition ${
                ex.timeline ? 'bg-pink-500' : 'bg-white/20'
              }`}
            />
          </div>
          {ex.timeline && (
            <p className="text-white/40 text-xs mt-2">
              Os marcos poderão ser editados depois de criar o projeto
            </p>
          )}
        </div>
      </div>
    </WizardShell>
  )
}
