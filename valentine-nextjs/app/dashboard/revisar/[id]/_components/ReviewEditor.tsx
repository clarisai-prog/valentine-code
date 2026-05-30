'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Heart, BookOpen, MapPin, MessageCircleHeart, AlertCircle,
  Pencil, Check, X, Loader2,
} from 'lucide-react'
import { apiFetch, ApiClientError } from '@/lib/apiClient'
import type { PresenteContext } from '@/lib/presente/context'
import type { InspectionReport } from '@/lib/presente/inspection'

const UNIVERSO_LABEL: Record<string, string> = {
  romantico: 'Romântico', cinema: 'Cinema', viagem: 'Viagem', gamer: 'Gamer',
  musica: 'Música', futebol: 'Futebol', historias: 'Histórias', astros: 'Astros',
  pet: 'Pet', anime: 'Anime', evolucao: 'Evolução', fe: 'Fé', motores: 'Motores',
  agro: 'Agro',
}

const FALTANDO_LABEL: Record<string, string> = {
  'carta.texto': 'Carta de abertura',
  'galeria.fotos': 'Fotos',
  'historia.marcaZero': 'Data do marco inicial',
  'universo.principal': 'Universo',
}

interface Form {
  nome_criador: string
  nome_destinatario: string
  apelido_destinatario: string
  carta_abertura_texto: string
  carta_abertura_assinatura: string
  carta_final_texto: string
  carta_final_assinatura: string
  marco_zero_data: string
  como_conheceram: string
  cidade_encontro: string
  universo_principal: string
  proposta_pergunta: string
}

function fromCtx(ctx: PresenteContext): Form {
  return {
    nome_criador: ctx.criador.nome ?? '',
    nome_destinatario: ctx.destinatario.nome ?? '',
    apelido_destinatario: ctx.destinatario.apelido ?? '',
    carta_abertura_texto: ctx.carta.texto ?? '',
    carta_abertura_assinatura: ctx.carta.assinatura ?? '',
    carta_final_texto: ctx.cartaFinal.texto ?? '',
    carta_final_assinatura: ctx.cartaFinal.assinatura ?? '',
    marco_zero_data: (ctx.historia.marcaZero ?? '').slice(0, 10),
    como_conheceram: ctx.historia.comoConheceram ?? '',
    cidade_encontro: ctx.historia.cidade ?? '',
    universo_principal: ctx.universo.principal ?? '',
    proposta_pergunta: ctx.extras.proposta.texto ?? '',
  }
}

function fmtData(iso: string | null | undefined): string | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

function Section({ icon: Icon, title, children }: { icon: typeof Heart; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-5" style={{ backgroundColor: 'var(--wiz-card)', border: '1px solid var(--wiz-border)' }}>
      <div className="flex items-center gap-2 mb-3">
        <Icon size={15} style={{ color: 'var(--wiz-rose)' }} />
        <h2 className="font-semibold text-sm">{title}</h2>
      </div>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  backgroundColor: 'var(--wiz-input-bg)',
  borderColor: 'var(--wiz-border)',
  color: 'var(--wiz-text)',
}

function TextInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl px-3 py-2 text-sm border outline-none"
      style={inputStyle}
    />
  )
}

function TextArea({ value, onChange, rows = 4 }: { value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      className="w-full rounded-xl px-3 py-2 text-sm border outline-none resize-y"
      style={inputStyle}
    />
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[11px] uppercase tracking-wider mb-1" style={{ color: 'var(--wiz-muted)' }}>
      {children}
    </label>
  )
}

export function ReviewEditor({
  ctx,
  report,
  presenteId,
}: {
  ctx: PresenteContext
  report: InspectionReport
  presenteId: string
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<Form>(() => fromCtx(ctx))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const temProposta = ctx.extras.proposta.ativo
  const universoLabel = UNIVERSO_LABEL[ctx.universo.principal] ?? ctx.universo.principal
  const marcaZero = fmtData(ctx.historia.marcaZero)
  const faltando = report.obrigatorios
    .filter((j) => j.status === 'ausente')
    .map((j) => FALTANDO_LABEL[j.campo] ?? j.campo)

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function startEdit() {
    setForm(fromCtx(ctx))
    setError(null)
    setEditing(true)
  }

  function cancel() {
    setEditing(false)
    setError(null)
  }

  async function save() {
    setSaving(true)
    setError(null)
    // Envia só o que mudou em relação ao estado atual (evita writes desnecessários).
    const initial = fromCtx(ctx)
    const payload: Record<string, string> = {}
    ;(Object.keys(form) as (keyof Form)[]).forEach((k) => {
      if (k === 'proposta_pergunta' && !temProposta) return
      if (form[k] !== initial[k]) payload[k] = form[k]
    })

    if (Object.keys(payload).length === 0) {
      setEditing(false)
      setSaving(false)
      return
    }

    try {
      await apiFetch(`/api/presentes/${presenteId}/revisar`, { method: 'PATCH', body: payload })
      setEditing(false)
      router.refresh()
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Não foi possível salvar. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {faltando.length > 0 && (
        <div className="rounded-2xl p-4 flex items-start gap-2" style={{ backgroundColor: 'var(--wiz-rose-light)' }}>
          <AlertCircle size={16} style={{ color: 'var(--wiz-rose-dark)' }} className="mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--wiz-rose-dark)' }}>Ainda falta preencher</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-rose-dark)' }}>
              {faltando.join(' · ')}. Você pode editar abaixo antes de aprovar.
            </p>
          </div>
        </div>
      )}

      {/* Barra de edição */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold" style={{ color: 'var(--wiz-muted)' }}>Suas informações</h2>
        {!editing ? (
          <button
            onClick={startEdit}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80"
            style={{ borderColor: 'var(--wiz-rose-light)', color: 'var(--wiz-rose-dark)', backgroundColor: 'var(--wiz-rose-light)' }}
          >
            <Pencil size={12} /> Editar informações
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button onClick={cancel} disabled={saving} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition hover:opacity-80 disabled:opacity-50" style={{ borderColor: 'var(--wiz-border)', color: 'var(--wiz-muted)' }}>
              <X size={12} /> Cancelar
            </button>
            <button onClick={save} disabled={saving} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold text-white transition hover:opacity-90 disabled:opacity-50" style={{ backgroundColor: 'var(--wiz-rose)' }}>
              {saving ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} Salvar
            </button>
          </div>
        )}
      </div>

      {error && <p className="text-sm" style={{ color: '#C94A4A' }}>{error}</p>}

      {/* Para quem é */}
      <Section icon={Heart} title="Para quem é">
        {editing ? (
          <div className="space-y-3">
            <div><Label>De (seu nome)</Label><TextInput value={form.nome_criador} onChange={(v) => set('nome_criador', v)} /></div>
            <div><Label>Para</Label><TextInput value={form.nome_destinatario} onChange={(v) => set('nome_destinatario', v)} /></div>
            <div><Label>Apelido (opcional)</Label><TextInput value={form.apelido_destinatario} onChange={(v) => set('apelido_destinatario', v)} /></div>
            <div>
              <Label>Universo</Label>
              <select value={form.universo_principal} onChange={(e) => set('universo_principal', e.target.value)} className="w-full rounded-xl px-3 py-2 text-sm border outline-none" style={inputStyle}>
                {Object.entries(UNIVERSO_LABEL).map(([k, label]) => (
                  <option key={k} value={k}>{label}</option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm whitespace-pre-line">De <strong>{ctx.criador.nome || '—'}</strong> para <strong>{ctx.destinatario.nome || '—'}</strong>{ctx.destinatario.apelido ? ` (${ctx.destinatario.apelido})` : ''}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--wiz-muted)' }}>Universo: {universoLabel}</p>
          </>
        )}
      </Section>

      {/* História */}
      <Section icon={MapPin} title="A história de vocês">
        {editing ? (
          <div className="space-y-3">
            <div><Label>Como se conheceram</Label><TextArea value={form.como_conheceram} onChange={(v) => set('como_conheceram', v)} rows={3} /></div>
            <div><Label>Cidade do encontro</Label><TextInput value={form.cidade_encontro} onChange={(v) => set('cidade_encontro', v)} /></div>
            <div><Label>Marco inicial</Label><input type="date" value={form.marco_zero_data} onChange={(e) => set('marco_zero_data', e.target.value)} className="w-full rounded-xl px-3 py-2 text-sm border outline-none" style={inputStyle} /></div>
          </div>
        ) : ctx.historia.comoConheceram || ctx.historia.cidade || marcaZero ? (
          <>
            {ctx.historia.comoConheceram && <p className="text-sm whitespace-pre-line">{ctx.historia.comoConheceram}</p>}
            <div className="mt-1 space-y-0.5">
              {ctx.historia.cidade && <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Cidade do encontro: {ctx.historia.cidade}</p>}
              {marcaZero && <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Marco inicial: {marcaZero}</p>}
            </div>
          </>
        ) : (
          <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Nada preenchido ainda.</p>
        )}
      </Section>

      {/* Cartas */}
      <Section icon={BookOpen} title="Cartas">
        {editing ? (
          <div className="space-y-3">
            <div><Label>Carta de abertura</Label><TextArea value={form.carta_abertura_texto} onChange={(v) => set('carta_abertura_texto', v)} /></div>
            <div><Label>Assinatura (abertura)</Label><TextInput value={form.carta_abertura_assinatura} onChange={(v) => set('carta_abertura_assinatura', v)} /></div>
            <div><Label>Carta final</Label><TextArea value={form.carta_final_texto} onChange={(v) => set('carta_final_texto', v)} /></div>
            <div><Label>Assinatura (final)</Label><TextInput value={form.carta_final_assinatura} onChange={(v) => set('carta_final_assinatura', v)} /></div>
          </div>
        ) : ctx.carta.texto || ctx.cartaFinal.texto ? (
          <div className="space-y-3">
            {ctx.carta.texto && (
              <div>
                <p className="text-[11px] uppercase tracking-wider mb-1" style={{ color: 'var(--wiz-muted)' }}>Abertura</p>
                <p className="text-sm whitespace-pre-line">{ctx.carta.texto}</p>
                {ctx.carta.assinatura && <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>— {ctx.carta.assinatura}</p>}
              </div>
            )}
            {ctx.cartaFinal.texto && (
              <div>
                <p className="text-[11px] uppercase tracking-wider mb-1" style={{ color: 'var(--wiz-muted)' }}>Final</p>
                <p className="text-sm whitespace-pre-line">{ctx.cartaFinal.texto}</p>
                {ctx.cartaFinal.assinatura && <p className="text-xs mt-0.5" style={{ color: 'var(--wiz-muted)' }}>— {ctx.cartaFinal.assinatura}</p>}
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Nenhuma carta escrita ainda.</p>
        )}
      </Section>

      {/* Proposta (só se ativa) */}
      {temProposta && (
        <Section icon={MessageCircleHeart} title="A grande pergunta">
          {editing ? (
            <div><Label>Pergunta</Label><TextArea value={form.proposta_pergunta} onChange={(v) => set('proposta_pergunta', v)} rows={2} /></div>
          ) : ctx.extras.proposta.texto ? (
            <p className="text-sm whitespace-pre-line">{ctx.extras.proposta.texto}</p>
          ) : (
            <p className="text-xs" style={{ color: 'var(--wiz-muted)' }}>Pergunta não definida.</p>
          )}
        </Section>
      )}
    </div>
  )
}
