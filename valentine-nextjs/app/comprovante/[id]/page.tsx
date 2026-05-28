import { requireUser } from '@/lib/auth/auth'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { notFound } from 'next/navigation'
import nextDynamic from 'next/dynamic'

export const dynamic = 'force-dynamic'

const StatusScreenBrick = nextDynamic(
  () => import('../_components/StatusScreenBrick'),
  { ssr: false }
)

interface Props {
  params: Promise<{ id: string }>
}

export default async function ComprovantePage({ params }: Props) {
  const user = await requireUser().catch(() => null)
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Faça login para visualizar o comprovante.</p>
      </div>
    )
  }

  const { id } = await params
  const db = supabaseAdmin()

  // Buscar pagamento
  const { data: pagamento } = await db
    .from('pagamentos_presentes')
    .select('id, presente_id, tipo, transacao_id, valor, metodo, status, gateway_raw, created_at')
    .eq('id', id)
    .eq('status', 'aprovado')
    .single()

  if (!pagamento) notFound()

  // Verificar proprietário via presente
  const { data: presente } = await db
    .from('presentes')
    .select('id, nome_criador, nome_destinatario, usuario_id, plano_tipo')
    .eq('id', pagamento.presente_id)
    .single()

  if (!presente || presente.usuario_id !== user.id) notFound()

  const planoLabel = presente.plano_tipo ? ['', 'Ori (3 meses)', 'Ori+ (6 meses)', 'Legado (1 ano)'][presente.plano_tipo] : '—'
  const dataPagamento = new Date(pagamento.created_at).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })

  const mpPublicKey = process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY ?? ''
  const mpPaymentId = pagamento.transacao_id ?? pagamento.id

  return (
    <html>
      <head>
        <title>Comprovante — Espaço AmOri</title>
        <style>{`
          @page { size: A4; margin: 0; }
          @media print {
            .no-print { display: none !important; }
            body { background: white; }
            .receipt { box-shadow: none !important; border: 1px solid #ddd !important; }
          }
        `}</style>
      </head>
      <body className="min-h-screen bg-[#FAF7F5] flex flex-col items-center py-8 px-4 font-sans text-[#2D2D2D]">
        {/* Botão imprimir */}
        <div className="no-print w-full max-w-md mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">Comprovante de Pagamento</h1>
            <p className="text-xs text-gray-500">Espaço AmOri</p>
          </div>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[#C97A8E] hover:opacity-90 transition shadow"
          >
            Baixar / Imprimir
          </button>
        </div>

        {/* Status Screen Brick — Mercado Pago (somente browser) */}
        {mpPublicKey && mpPaymentId && (
          <div className="no-print w-full max-w-md mb-6">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden p-4">
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 text-center">
                Status oficial — Mercado Pago
              </p>
              <StatusScreenBrick paymentId={mpPaymentId} publicKey={mpPublicKey} />
            </div>
          </div>
        )}

        {/* Recibo */}
        <div className="receipt w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="bg-[#C97A8E] text-white px-6 py-6 text-center">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="mx-auto mb-2" stroke="currentColor" strokeWidth="1.5">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            <p className="text-sm font-semibold tracking-wider uppercase opacity-90">Comprovante de Pagamento</p>
            <p className="text-xs opacity-75 mt-1">Espaço AmOri</p>
          </div>

          <div className="px-6 py-6 space-y-5">
            {/* Status */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Status</span>
              <span className="text-sm font-bold text-green-600 bg-green-50 px-2.5 py-0.5 rounded-full">Aprovado</span>
            </div>

            {/* Valor */}
            <div className="text-center py-4 border-y border-dashed border-gray-200">
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Valor pago</p>
              <p className="text-3xl font-bold text-[#2D2D2D]">
                R$ {Number(pagamento.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>

            {/* Detalhes */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Data</span>
                <span className="font-medium">{dataPagamento}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Método</span>
                <span className="font-medium uppercase">{pagamento.metodo ?? 'PIX'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tipo</span>
                <span className="font-medium">{pagamento.tipo === 'plano' ? 'Plano de presente' : 'Add-on Jogo'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Plano</span>
                <span className="font-medium">{planoLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Presente</span>
                <span className="font-medium">{presente.nome_criador} → {presente.nome_destinatario}</span>
              </div>
            </div>

            {/* ID da transação */}
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">ID da transação</p>
              <p className="text-xs font-mono text-gray-600 break-all">{pagamento.transacao_id ?? pagamento.id}</p>
            </div>

            {/* Rodapé */}
            <div className="text-center pt-2">
              <p className="text-[10px] text-gray-400">
                Este documento é um comprovante eletrônico de pagamento processado via{' '}
                {pagamento.metodo?.startsWith('mercadopago') ? 'Mercado Pago' : 'Mercado Pago'}
                .
              </p>
              <p className="text-[10px] text-gray-400 mt-1">
                Dúvidas? suporte@espacoamori.com
              </p>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
