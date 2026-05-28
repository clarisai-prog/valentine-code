import { supabaseAdmin } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export default async function AdminConfiguracoes() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">Configurações</h1>
      <p className="text-white/30 text-sm mb-8">Visualização do estado atual do sistema</p>

      <section className="mb-8">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">Integrações</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Supabase', envKey: 'SUPABASE_URL', type: 'DB + Auth' },
            { name: 'Mercado Pago', envKey: 'MERCADO_PAGO_ACCESS_TOKEN', type: 'Pagamentos' },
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
