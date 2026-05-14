'use client'

import { useState } from 'react'
import { projectUrl } from '@/lib/utils'

const THEMES = [
  { id: 'rose', label: '🌹 Rosa', color: '#fb7185' },
  { id: 'purple', label: '💜 Roxo', color: '#a855f7' },
  { id: 'sepia', label: '📜 Sépia', color: '#b5835a' },
  { id: 'dark', label: '🌙 Dark', color: '#334155' },
  { id: 'garden', label: '🌿 Jardim', color: '#4ade80' },
]

export default function CreatePage() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    senderName: '',
    recipientName: '',
    theme: 'rose',
    message: '',
  })
  const [result, setResult] = useState<{ slug: string } | null>(null)
  const [loading, setLoading] = useState(false)

  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  async function handleSubmit() {
    setLoading(true)
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: form.senderName,
          recipientName: form.recipientName,
          theme: form.theme,
          sections: [
            {
              type: 'typewriter_letter',
              order: 1,
              config: { text: form.message },
            },
          ],
          media: { photos: [], songs: [] },
        }),
      })
      const data = await res.json()
      if (data.slug) setResult(data)
      else alert('Erro: ' + data.error)
    } catch {
      alert('Erro ao criar projeto')
    } finally {
      setLoading(false)
    }
  }

  if (result) {
    const url = projectUrl(result.slug)
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
        <div className="text-6xl">🎉</div>
        <h1 className="text-3xl font-bold text-white">Sua página foi criada!</h1>
        <p className="text-pink-200">Copie o link abaixo e envie para {form.recipientName}:</p>
        <div className="bg-white/10 rounded-xl px-6 py-4 text-white font-mono text-sm break-all">
          {url}
        </div>
        <button
          onClick={() => navigator.clipboard.writeText(url)}
          className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-full font-semibold transition"
        >
          📋 Copiar link
        </button>
        <button
          onClick={() => {
            const wa = `https://wa.me/?text=${encodeURIComponent(`💌 Tenho uma mensagem especial para você: ${url}`)}`
            window.open(wa, '_blank')
          }}
          className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-full font-semibold transition"
        >
          💬 Enviar pelo WhatsApp
        </button>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md">
        {/* Progress bar */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-all ${
                s <= step ? 'bg-pink-500' : 'bg-white/20'
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-white">Quem está enviando? 💌</h2>
            <input
              type="text"
              placeholder="Seu nome"
              value={form.senderName}
              onChange={(e) => update('senderName', e.target.value)}
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 outline-none focus:border-pink-400"
            />
            <input
              type="text"
              placeholder="Nome de quem vai receber"
              value={form.recipientName}
              onChange={(e) => update('recipientName', e.target.value)}
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 outline-none focus:border-pink-400"
            />
            <button
              disabled={!form.senderName || !form.recipientName}
              onClick={() => setStep(2)}
              className="bg-pink-500 disabled:opacity-40 text-white px-6 py-3 rounded-full font-semibold mt-2 transition"
            >
              Continuar →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-white">Escolha o tema 🎨</h2>
            <div className="grid grid-cols-3 gap-3">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => update('theme', t.id)}
                  className={`p-3 rounded-xl border-2 transition text-sm font-medium ${
                    form.theme === t.id
                      ? 'border-white text-white scale-105'
                      : 'border-white/20 text-white/60'
                  }`}
                  style={{
                    backgroundColor: form.theme === t.id ? t.color + '33' : 'transparent',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex gap-3 mt-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 border border-white/20 text-white px-6 py-3 rounded-full transition"
              >
                ← Voltar
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 bg-pink-500 text-white px-6 py-3 rounded-full font-semibold transition"
              >
                Continuar →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-white">Escreva sua mensagem ✍️</h2>
            <textarea
              rows={6}
              placeholder={`Escreva o que você sente por ${form.recipientName || 'ela/ele'}...`}
              value={form.message}
              onChange={(e) => update('message', e.target.value)}
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 outline-none focus:border-pink-400 resize-none"
            />
            <div className="flex gap-3 mt-2">
              <button
                onClick={() => setStep(2)}
                className="flex-1 border border-white/20 text-white px-6 py-3 rounded-full transition"
              >
                ← Voltar
              </button>
              <button
                disabled={!form.message || loading}
                onClick={handleSubmit}
                className="flex-1 bg-pink-500 disabled:opacity-40 text-white px-6 py-3 rounded-full font-semibold transition"
              >
                {loading ? '⏳ Criando...' : '🚀 Criar página'}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
