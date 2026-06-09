// Pele NOVA do checkout (F6). Self-guard idêntico ao /checkout vivo (UUID + sessão
// + posse do presente) — o checkout não depende do middleware. A pele real (transição
// form→cofre, useCheckout) vive em CheckoutNovoClient. NÃO toca o /checkout vivo.
import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase/server'
import CheckoutNovoClient from './CheckoutNovoClient'
import type { CheckoutPresente } from './_hooks/useCheckout'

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
    .select('id, plano_tipo, addon_jogo, addon_ceu_estelar, addon_momento_final, status_ativo, nome_destinatario')
    .eq('id', presenteId)
    .eq('usuario_id', user.id)
    .single()

  if (!presente) {
    redirect('/criar')
  }

  const checkoutPresente: CheckoutPresente = {
    id: presente.id,
    plano_tipo: ([1, 2, 3].includes(presente.plano_tipo ?? 0) ? presente.plano_tipo : 2) as 1 | 2 | 3,
    addon_jogo: presente.addon_jogo ?? false,
    addon_ceu_estelar: presente.addon_ceu_estelar ?? false,
    addon_momento_final: presente.addon_momento_final ?? false,
    status_ativo: presente.status_ativo ?? false,
    nome_destinatario: presente.nome_destinatario ?? '',
  }

  return <CheckoutNovoClient presente={checkoutPresente} />
}
