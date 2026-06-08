// Andaime (F4) da pele NOVA do checkout. Self-guard idêntico ao /checkout vivo
// (UUID + sessão + posse do presente) — o checkout não depende do middleware.
// A pele real (transição form→cofre em Framer Motion, useCheckout extraído na
// F6a) entra na F6. Não toca o /checkout vivo.
import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase/server'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

interface Props {
  searchParams: Promise<{ presenteId?: string }>
}

export default async function CheckoutNovoPage({ searchParams }: Props) {
  const { presenteId } = await searchParams

  if (!presenteId || !UUID_RE.test(presenteId)) {
    redirect('/criar')
  }

  const supabase = await supabaseServer()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/auth?next=${encodeURIComponent(`/checkout-novo?presenteId=${presenteId}`)}`)
  }

  const { data: presente } = await supabase
    .from('presentes')
    .select('id, nome_destinatario')
    .eq('id', presenteId)
    .eq('usuario_id', user.id)
    .single()

  if (!presente) {
    redirect('/criar')
  }

  const destinatario =
    presente.nome_destinatario && !presente.nome_destinatario.startsWith('_')
      ? presente.nome_destinatario
      : 'você'

  return (
    <div
      className="wizard-theme min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: 'var(--wiz-bg)' }}
    >
      <div className="text-center space-y-3">
        <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--wiz-muted)' }}>
          Espaço AmOri
        </p>
        <h1 className="font-display text-2xl" style={{ color: 'var(--wiz-text)' }}>
          Checkout — pele nova
        </h1>
        <p className="text-sm" style={{ color: 'var(--wiz-muted)' }}>
          Andaime (F4) · presente para {destinatario}. A pele real entra na F6.
        </p>
      </div>
    </div>
  )
}
