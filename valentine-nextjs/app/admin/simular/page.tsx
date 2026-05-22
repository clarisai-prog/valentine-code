import Link from 'next/link'
import { UNIVERSOS } from '@/lib/universos'

export default function SimularPage() {
  const universos = Object.values(UNIVERSOS)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Simulador de Universos</h1>
        <p className="text-white/40 text-sm">
          Pré-visualize a experiência completa com dados fictícios para cada universo.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {universos.map((u) => (
          <Link
            key={u.id}
            href={`/admin/simular/preview?u=${u.id}`}
            className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-white/30 transition-all hover:scale-[1.02]"
            style={{ background: u.paleta.background }}
          >
            {/* Color accent strip */}
            <div
              className="absolute top-0 left-0 right-0 h-1"
              style={{ background: u.paleta.botoes }}
            />

            <div className="p-5 pt-6">
              <div className="text-4xl mb-3">{u.emoji}</div>
              <p
                className="font-semibold text-sm leading-tight mb-1"
                style={{ color: u.paleta.textoPrincipal }}
              >
                {u.nome}
              </p>
              <p
                className="text-xs opacity-60 leading-snug line-clamp-2"
                style={{ color: u.paleta.textoSecundario }}
              >
                {u.microcopys.contador}
              </p>
            </div>

            <div
              className="px-5 pb-4 flex items-center gap-1 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: u.paleta.botoes }}
            >
              Ver simulação →
            </div>
          </Link>
        ))}
      </div>

      <p className="text-white/20 text-xs mt-8">
        Todos os dados são fictícios. Módulos ativos: carta, contador, playlist, galeria, flip cards, linha do tempo, modo destino, proposta, pergunta, tela final.
      </p>
    </div>
  )
}
