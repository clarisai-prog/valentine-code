import { supabaseAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export default async function AdminConfiguracoes() {
  const db = supabaseAdmin()
  const { data: plans } = await db
    .from('plans')
    .select('*')
    .order('price_brl', { ascending: true })

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">Configurações</h1>
      <p className="text-white/30 text-sm mb-8">Visualização do estado atual do sistema</p>

      <section className="mb-8">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">Planos</h2>
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-white/30 text-xs uppercase tracking-wider">
                <th className="text-left px-4 py-3">Nome</th>
                <th className="text-left px-4 py-3">Tipo</th>
                <th className="text-left px-4 py-3">Preço</th>
                <th className="text-left px-4 py-3">Intervalo</th>
                <th className="text-left px-4 py-3">Limite projetos</th>
                <th className="text-left px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {(plans ?? []).map((p) => (
                <tr key={p.id} className="border-b border-white/5">
                  <td className="px-4 py-3 text-white font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-white/50">{p.plan_type}</td>
                  <td className="px-4 py-3 text-white">
                    {p.price_brl != null
                      ? `R$ ${Number(p.price_brl).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                      : 'Grátis'}
                  </td>
                  <td className="px-4 py-3 text-white/50">{p.interval ?? '—'}</td>
                  <td className="px-4 py-3 text-white/50">{p.project_limit}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${p.active ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                      {p.active ? 'ativo' : 'inativo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(plans ?? []).length === 0 && (
            <p className="text-center text-white/20 py-6 text-sm">Nenhum plano cadastrado.</p>
          )}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">Integrações</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Supabase', envKey: 'SUPABASE_URL', type: 'DB + Auth' },
            { name: 'PagBank', envKey: 'PAGBANK_TOKEN', type: 'Pagamentos' },
            { name: 'Upstash Redis', envKey: 'UPSTASH_REDIS_REST_URL', type: 'Rate limit' },
          ].map((integration) => (
            <div key={integration.name} className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center justify-between mb-1">
                <p className="text-white font-medium text-sm">{integration.name}</p>
                <span className={`w-2 h-2 rounded-full ${
                  process.env[integration.envKey] ? 'bg-green-400' : 'bg-red-400'
                }`} />
              </div>
              <p className="text-white/30 text-xs">{integration.type}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">Variáveis de ambiente</h2>
        <p className="text-white/20 text-sm">
          Configuradas em <span className="font-mono text-white/40">.env.local</span> (Vercel Dashboard em produção).
          Nunca exibidas aqui por segurança.
        </p>
      </section>
    </div>
  )
}
