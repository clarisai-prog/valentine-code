import type { Json } from '@/lib/db-types'

// ── Callbacks obrigatórios para todo template ────────────────────────────

export interface TemplateCallbacks {
  onAcceitar: () => Promise<void>
  onRecusar: () => Promise<void>
  onResponderPergunta: (resposta: string) => Promise<void>
}

// ── Contrato de dados normalizado — a única fonte de verdade do template ─────

export interface PresenteContext {
  criador: {
    nome: string
    nascDiaMes: string | null // "MM-DD"
  }
  destinatario: {
    nome: string
    apelido: string | null
  }
  universo: {
    principal: string // "romantico" | "cosmos" | ...
    personalidades: string[]
    hobbies: string[]
  }
  historia: {
    marcaZero: string | null // ISO date
    dataEntrega: string | null // ISO date
    comoConheceram: string | null
    cidade: string | null
    momentoTipo: string | null
  }
  carta: {
    texto: string | null
  }
  cartaFinal: {
    texto: string | null
    assinatura: string | null
  }
  galeria: {
    fotos: string[] // URLs do Supabase Storage
  }
  playlist: {
    items: Array<{
      titulo: string
      artista: string | null
      urlOriginal: string
    }>
  }
  flipCards: Array<{
    frente: string
    verso: string
  }>
  linhaTempo: Array<{
    titulo: string
    data: string // ISO date
    icone: string | null
  }>
  conquistas: Array<{
    titulo: string
    descricao: string
    icone: string | null
  }>
  extras: {
    destino: {
      ativo: boolean
      signoCriador: string | null
      signoDestinatario: string | null
    }
    mapaEstrelas: {
      ativo: boolean
      data: string | null
    }
    jogo: {
      ativo: boolean
    }
    proposta: {
      ativo: boolean
      texto: string | null
      tipo: 'sim_nao' | 'pergunta_personalizada' | null
      jaRespondeu: boolean
      resposta: string | null
    }
    momentoFinal: {
      ativo: boolean
    }
  }
  meta: {
    versao: 'v1' | 'v2'
    hash: string
    criadoEm: string
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

export function fotoUrl(url: string, width: number, quality = 80): string {
  if (!url) return url
  return (
    url.replace('/object/public/', '/render/image/public/') +
    `?width=${width}&quality=${quality}&resize=cover`
  )
}

// ── Normalização ───────────────────────────────────────────────────────────

interface RawPresente {
  id: string
  nome_criador: string
  nasc_criador: string | null
  nome_destinatario: string
  apelido_destinatario: string | null
  nasc_destinatario: string | null
  signo_criador: string | null
  signo_destinatario: string | null
  marco_zero_data: string | null
  data_entrega: string | null
  como_conheceram: string | null
  cidade_encontro: string | null
  momento_tipo: string | null
  config_universo: Json
  metadados_casal: Json
  carta_texto: string | null
  carta_assinatura: string | null
  carta_final_texto: string | null
  carta_final_assinatura: string | null
  flip_cards_gerados: Json
  modulos_ativos: Json
  addon_jogo: boolean
  addon_ceu_estelar: boolean
  addon_momento_final: boolean
  schema_version: number | null
  link_hash: string | null
  created_at: string
}

interface RawFoto {
  url_storage: string
  tipo: 'capa' | 'playlist' | 'galeria'
}

interface RawPlaylistItem {
  config: Json
}

interface RawLinhaTempo {
  titulo_evento: string
  data_marco: string
  icone: string | null
}

interface RawConquista {
  titulo_conquista: string
  icone_url: string | null
  is_personalizada: boolean
}

interface RawProposta {
  pergunta: string
  label_sim: string | null
  label_nao: string | null
}

interface RawResposta {
  resposta: string | null
}

interface UnlockData {
  presente: RawPresente
  fotos: RawFoto[]
  playlist: RawPlaylistItem | null
  linha_tempo: RawLinhaTempo[]
  conquistas: RawConquista[]
  proposta: RawProposta | null
  respostas_pergunta: RawResposta | null
}

export function normalizarParaContexto(data: UnlockData): PresenteContext {
  const p = data.presente
  const config = (p.config_universo as Record<string, unknown>) ?? {}
  const metadados = (p.metadados_casal as Record<string, unknown>) ?? {}
  const modulos = (p.modulos_ativos as Record<string, unknown>) ?? {}
  const schemaVersion = p.schema_version ?? 0
  const isV2 = schemaVersion >= 2

  const universoPrincipal = (config.universo_principal as string) ?? 'romantico'
  const personalidades = Array.isArray(metadados.personalidades)
    ? (metadados.personalidades as string[])
    : []
  const hobbies = Array.isArray(metadados.hobbies) ? (metadados.hobbies as string[]) : []

  // Playlist
  const playlistItems: PresenteContext['playlist']['items'] = []
  if (data.playlist) {
    const pc = data.playlist.config as Record<string, unknown> | null
    if (pc) {
      const tipo = pc.tipo as string | undefined
      if (tipo === 'manual') {
        const musicas = Array.isArray(pc.musicas_manuais)
          ? (pc.musicas_manuais as Array<{ titulo?: string; artista?: string; motivo?: string }>)
          : []
        for (const m of musicas) {
          playlistItems.push({
            titulo: m.titulo ?? '',
            artista: m.artista ?? null,
            urlOriginal: '',
          })
        }
      } else {
        const url = (pc.url_original as string) ?? ''
        playlistItems.push({
          titulo: 'Playlist',
          artista: null,
          urlOriginal: url,
        })
      }
    }
  }

  // Flip cards
  const flipCards: PresenteContext['flipCards'] = []
  if (Array.isArray(p.flip_cards_gerados)) {
    for (const fc of p.flip_cards_gerados as Array<Record<string, unknown>>) {
      if (fc && typeof fc === 'object') {
        flipCards.push({
          frente: String(fc.frente ?? fc.pergunta ?? ''),
          verso: String(fc.verso ?? fc.resposta ?? ''),
        })
      }
    }
  }

  // Proposta / pergunta personalizada
  let propostaAtiva = false
  let propostaTexto: string | null = null
  let propostaTipo: 'sim_nao' | 'pergunta_personalizada' | null = null

  if (isV2) {
    if (p.addon_momento_final && data.proposta) {
      propostaAtiva = true
      propostaTexto = data.proposta.pergunta
      propostaTipo = 'sim_nao'
    }
  } else {
    const pp = modulos.pergunta_personalizada as
      | { ativa?: boolean; pergunta?: string; formato?: string }
      | undefined
    if (pp?.ativa) {
      propostaAtiva = true
      propostaTexto = pp.pergunta ?? null
      propostaTipo = (pp.formato as 'sim_nao' | 'pergunta_personalizada') ?? 'sim_nao'
    }
    if (modulos.proposta === true) {
      propostaAtiva = true
      propostaTexto = data.proposta?.pergunta ?? null
      propostaTipo = 'sim_nao'
    }
  }

  const jaRespondeu = !!data.respostas_pergunta?.resposta

  return {
    criador: {
      nome: p.nome_criador,
      nascDiaMes: p.nasc_criador,
    },
    destinatario: {
      nome: p.nome_destinatario,
      apelido: p.apelido_destinatario,
    },
    universo: {
      principal: universoPrincipal,
      personalidades,
      hobbies,
    },
    historia: {
      marcaZero: p.marco_zero_data,
      dataEntrega: p.data_entrega,
      comoConheceram: p.como_conheceram,
      cidade: p.cidade_encontro,
      momentoTipo: p.momento_tipo,
    },
    carta: {
      texto: p.carta_texto,
    },
    cartaFinal: {
      texto: p.carta_final_texto,
      assinatura: p.carta_final_assinatura,
    },
    galeria: {
      fotos: data.fotos
        .filter((f) => f.tipo === 'galeria')
        .map((f) => f.url_storage),
    },
    playlist: {
      items: playlistItems,
    },
    flipCards,
    linhaTempo: data.linha_tempo.map((m) => ({
      titulo: m.titulo_evento,
      data: m.data_marco,
      icone: m.icone,
    })),
    conquistas: data.conquistas.map((c) => ({
      titulo: c.titulo_conquista,
      descricao: c.is_personalizada ? 'Conquista personalizada' : 'Conquista especial',
      icone: c.icone_url,
    })),
    extras: {
      destino: {
        ativo: isV2
          ? !!(p.signo_criador && p.signo_destinatario)
          : !!modulos.modo_destino,
        signoCriador: p.signo_criador,
        signoDestinatario: p.signo_destinatario,
      },
      mapaEstrelas: {
        ativo: isV2 ? p.addon_ceu_estelar : !!modulos.mapa_estrelas,
        data: p.marco_zero_data,
      },
      jogo: {
        ativo: isV2 ? p.addon_jogo : !!modulos.flip_cards,
      },
      proposta: {
        ativo: propostaAtiva,
        texto: propostaTexto,
        tipo: propostaTipo,
        jaRespondeu,
        resposta: data.respostas_pergunta?.resposta ?? null,
      },
      momentoFinal: {
        ativo: isV2 ? p.addon_momento_final : !!modulos.carta_final,
      },
    },
    meta: {
      versao: isV2 ? 'v2' : 'v1',
      hash: p.link_hash ?? '',
      criadoEm: p.created_at,
    },
  }
}

// ── Conversão de ExperienciaData (legado / simulador) ────────────────────────

export function experienciaDataToContext(data: import('../types').ExperienciaData): PresenteContext {
  return normalizarParaContexto({
    presente: data.presente as unknown as RawPresente,
    fotos: data.fotos as unknown as RawFoto[],
    playlist: data.playlist as unknown as RawPlaylistItem | null,
    linha_tempo: data.linha_tempo as unknown as RawLinhaTempo[],
    conquistas: data.conquistas as unknown as RawConquista[],
    proposta: data.proposta as unknown as RawProposta | null,
    respostas_pergunta: null,
  })
}
