import { supabaseAdmin } from '@/lib/supabase/admin'
import AdminPlanosForm from './_components/AdminPlanosForm'
import AdminCuponsManager from './_components/AdminCuponsManager'

export const dynamic = 'force-dynamic'

export default async function AdminConfiguracoes() {
  const db = supabaseAdmin()
  const [planosR, recursosR, matrizR] = await Promise.all([
    db.from('planos').select('*').order('ordem'),
    db.from('recursos').select('*').order('key'),
    db.from('plano_recursos').select('*'),
  ])
  const temPlanos = (planosR.data?.length ?? 0) > 0

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)] mb-1">Configurações</h1>
      <p className="text-[var(--color-text-muted)] text-sm mb-8">
        Visualização do estado atual do sistema
      </p>

      <section className="mb-10">
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-3">
          Planos &amp; Recursos
        </h2>
        {temPlanos ? (
          <AdminPlanosForm
            initialPlanos={planosR.data ?? []}
            initialRecursos={recursosR.data ?? []}
            initialMatriz={matrizR.data ?? []}
          />
        ) : (
          <p className="text-sm text-[var(--color-text-muted)]">
            Tabela de planos ainda não criada. Aplique a migration <span className="font-mono">036_planos_data_driven</span> no Supabase.
          </p>
        )}
      </section>

      <section className="mb-10">
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-3">
          Cupons
        </h2>
        <AdminCuponsManager />
      </section>

      <section className="mb-8">
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-3">
          Integrações
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Supabase', envKey: 'SUPABASE_URL', type: 'DB + Auth' },
            { name: 'Mercado Pago', envKey: 'MERCADO_PAGO_ACCESS_TOKEN', type: 'Pagamentos' },
            { name: 'Upstash Redis', envKey: 'UPSTASH_REDIS_REST_URL', type: 'Rate limit' },
          ].map((integration) => (
            <div key={integration.name} className="glass rounded-xl p-4">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[var(--color-text)] font-medium text-sm">{integration.name}</p>
                <span
                  className={`w-2 h-2 rounded-full ${
                    process.env[integration.envKey]
                      ? 'bg-[#2A8B7A]'
                      : 'bg-[#C94A4A]'
                  }`}
                />
              </div>
              <p className="text-[var(--color-text-muted)] text-xs">{integration.type}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-[var(--color-text-variant)] uppercase tracking-wider mb-3">
          Variáveis de ambiente
        </h2>
        <p className="text-[var(--color-text-muted)] text-sm">
          Configuradas em{' '}
          <span className="font-mono text-[var(--color-text-variant)]">.env.local</span>{' '}
          (Vercel Dashboard em produção). Nunca exibidas aqui por segurança.
        </p>
      </section>
    </div>
  )
}
