/**
 * normalizePresente — motor único de normalização da experiência do presente.
 *
 * Substitui os dois mappers divergentes (apiToContext em TelaDesbloqueioPage e
 * experienciaDataToContext em context.tsx). Recebe o payload cru do unlock e
 * devolve:
 *   - ctx:    PresenteContext serializável (o que o template consome)
 *   - report: InspectionReport (a jornada de cada campo, p/ admin e criador)
 *
 * CORREÇÕES de bug de chave vs apiToContext (ver MAPA_ENTREGAVEIS_v2 Bloco 2.5):
 *   - linha do tempo: titulo_evento / data_marco  (era m.titulo / m.data → '')
 *   - conquistas:     titulo_conquista / icone_url (era c.titulo / c.descricao → '')
 *   - playlist:       config jsonb (objeto único)  (era .map sobre objeto → quebrado)
 *   - história:       como_conheceram / cidade do jsonb (era coluna flat → '')
 *
 * Comportamento de runtime preservado: destino/mapaEstrelas/jogo/momentoFinal
 * continuam inativos (ativo:false) — ativá-los é decisão de produto (não-F0).
 * O report os marca como 'descartado' para ficarem visíveis.
 */
import type { PresenteContext } from './context'
import type { FieldJourney, InspectionReport, FieldStatus } from './inspection'
import { isConsumidoPelaTela } from './inspection'
import { unlockPayloadSchema, type PlaylistConfig } from './unlockSchema'

function asString(v: unknown): string {
  return v == null ? '' : String(v)
}

function pickJsonString(obj: unknown, key: string): string {
  if (obj && typeof obj === 'object' && key in obj) {
    return asString((obj as Record<string, unknown>)[key])
  }
  return ''
}

/** Achata o `config` jsonb da playlist (discriminated union) numa lista uniforme. */
function flattenPlaylist(
  config: Record<string, unknown> | null,
): { titulo: string; artista: string; urlOriginal: string }[] {
  if (!config) return []
  const c = config as Partial<PlaylistConfig> & Record<string, unknown>
  if (c.tipo === 'manual' && Array.isArray(c.musicas_manuais)) {
    return c.musicas_manuais.map((m) => ({
      titulo: asString(m?.titulo),
      artista: asString(m?.artista),
      urlOriginal: '',
    }))
  }
  if (c.tipo === 'link_unico' || c.tipo === 'playlist_pronta') {
    // Sem faixas individuais; expõe a URL como único item.
    return [{ titulo: '', artista: '', urlOriginal: asString(c.url_original) }]
  }
  return []
}

export interface NormalizeResult {
  ctx: PresenteContext
  report: InspectionReport
}

export function normalizePresente(raw: unknown): NormalizeResult {
  const parsed = unlockPayloadSchema.safeParse(raw)
  const contratoOk = parsed.success
  const errosContrato = parsed.success
    ? []
    : parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)

  // Fallback tolerante: mesmo com contrato quebrado, tenta montar o que der.
  const data = (parsed.success ? parsed.data : (raw as Record<string, unknown>)) ?? {}
  const presente = (data.presente ?? {}) as Record<string, unknown>
  const fotos = (Array.isArray(data.fotos) ? data.fotos : []) as Array<Record<string, unknown>>
  const playlistRow = (data.playlist ?? null) as Record<string, unknown> | null
  const linhaTempoRows = (Array.isArray(data.linha_tempo) ? data.linha_tempo : []) as Array<
    Record<string, unknown>
  >
  const conquistasRows = (Array.isArray(data.conquistas) ? data.conquistas : []) as Array<
    Record<string, unknown>
  >
  const proposta = (data.proposta ?? null) as Record<string, unknown> | null

  const journeys: FieldJourney[] = []
  const track = (
    campo: string,
    origem: string,
    flags: {
      existeNoBanco: boolean
      chegouAoUnlock: boolean
      chegouAoCtx: boolean
      status: FieldStatus
      observacao?: string
    },
  ) => {
    journeys.push({
      campo,
      origem,
      consumidoPelaTela: isConsumidoPelaTela(campo),
      ...flags,
    })
  }

  // ── Universo / nomes (já corretos hoje) ───────────────────────────────────
  const universoPrincipal = asString(
    (presente.config_universo as Record<string, unknown> | null)?.universo_principal ?? 'viagem',
  )

  // ── Identidade / universo / cartas (consumidos pela tela; rastreados p/ matriz completa) ──
  const nomeCriador = asString(presente.nome_criador)
  track('criador.nome', 'presentes.nome_criador', {
    existeNoBanco: !!nomeCriador,
    chegouAoUnlock: !!nomeCriador,
    chegouAoCtx: !!nomeCriador,
    status: nomeCriador ? 'ok' : 'ausente',
  })
  const nomeDestinatario = asString(presente.nome_destinatario)
  track('destinatario.nome', 'presentes.nome_destinatario', {
    existeNoBanco: !!nomeDestinatario,
    chegouAoUnlock: !!nomeDestinatario,
    chegouAoCtx: !!nomeDestinatario,
    status: nomeDestinatario ? 'ok' : 'ausente',
  })
  const universoRaw = asString(
    (presente.config_universo as Record<string, unknown> | null)?.universo_principal ?? '',
  )
  track('universo.principal', 'config_universo.universo_principal (jsonb)', {
    existeNoBanco: !!universoRaw,
    chegouAoUnlock: presente.config_universo != null,
    chegouAoCtx: true, // ctx sempre tem (default 'viagem' quando vazio)
    status: universoRaw ? 'ok' : 'ausente',
  })
  const cartaTexto = asString(presente.carta_abertura_texto || presente.carta_texto)
  track('carta.texto', 'presentes.carta_abertura_texto', {
    existeNoBanco: !!cartaTexto,
    chegouAoUnlock: !!cartaTexto,
    chegouAoCtx: !!cartaTexto,
    status: cartaTexto ? 'ok' : 'ausente',
  })
  const cartaAssinatura = asString(presente.carta_abertura_assinatura)
  track('carta.assinatura', 'presentes.carta_abertura_assinatura', {
    existeNoBanco: !!cartaAssinatura,
    chegouAoUnlock: !!cartaAssinatura,
    chegouAoCtx: !!cartaAssinatura,
    status: cartaAssinatura ? 'ok' : 'ausente',
  })
  const cartaFinalTexto = asString(presente.carta_final_texto)
  track('cartaFinal.texto', 'presentes.carta_final_texto', {
    existeNoBanco: !!cartaFinalTexto,
    chegouAoUnlock: !!cartaFinalTexto,
    chegouAoCtx: !!cartaFinalTexto,
    status: cartaFinalTexto ? 'ok' : 'ausente',
  })
  const cartaFinalAssinatura = asString(presente.carta_final_assinatura)
  track('cartaFinal.assinatura', 'presentes.carta_final_assinatura', {
    existeNoBanco: !!cartaFinalAssinatura,
    chegouAoUnlock: !!cartaFinalAssinatura,
    chegouAoCtx: !!cartaFinalAssinatura,
    status: cartaFinalAssinatura ? 'ok' : 'ausente',
  })
  const marcoZero = asString(presente.marco_zero_data)
  track('historia.marcaZero', 'presentes.marco_zero_data', {
    existeNoBanco: !!marcoZero,
    chegouAoUnlock: !!marcoZero,
    chegouAoCtx: true, // ctx usa default (now) quando vazio
    status: marcoZero ? 'ok' : 'ausente',
  })

  // ── História: lê do jsonb (CORRIGIDO — era coluna flat) ───────────────────
  const comoConheceram =
    pickJsonString(presente.textos_abertos, 'como_conheceram') ||
    asString(presente.como_conheceram)
  const cidade =
    pickJsonString(presente.metadados_casal, 'cidade_encontro') ||
    asString(presente.cidade_encontro)
  track('historia.comoConheceram', 'textos_abertos.como_conheceram (jsonb)', {
    existeNoBanco: !!comoConheceram,
    chegouAoUnlock: presente.textos_abertos != null,
    chegouAoCtx: !!comoConheceram,
    status: comoConheceram ? 'ok' : 'ausente',
    observacao: 'corrigido: lê do jsonb textos_abertos (era coluna flat → "")',
  })
  track('historia.cidade', 'metadados_casal.cidade_encontro (jsonb)', {
    existeNoBanco: !!cidade,
    chegouAoUnlock: presente.metadados_casal != null,
    chegouAoCtx: !!cidade,
    status: cidade ? 'ok' : 'ausente',
    observacao: 'corrigido: lê do jsonb metadados_casal (era coluna flat → "")',
  })

  // ── Galeria (key correta hoje: url_storage) ───────────────────────────────
  const galeriaFotos = fotos.map((f) => asString(f.url_storage)).filter(Boolean)
  track('galeria.fotos', 'fotos.url_storage', {
    existeNoBanco: fotos.length > 0,
    chegouAoUnlock: fotos.length > 0,
    chegouAoCtx: galeriaFotos.length > 0,
    status: fotos.length === 0 ? 'ausente' : 'degradado',
    observacao: 'degradado: descarta legenda/tipo/ordem (só url)',
  })

  // ── Playlist (CORRIGIDO — config jsonb, objeto único) ─────────────────────
  const playlistItems = flattenPlaylist(
    (playlistRow?.config ?? null) as Record<string, unknown> | null,
  )
  track('playlist.items', 'playlist_items.config (jsonb)', {
    existeNoBanco: playlistRow != null,
    chegouAoUnlock: playlistRow != null,
    chegouAoCtx: playlistItems.length > 0,
    status: playlistRow == null ? 'ausente' : 'ok',
    observacao: 'corrigido: lê config jsonb de objeto único (era .map sobre objeto → quebrado)',
  })

  // ── Linha do tempo (CORRIGIDO — titulo_evento / data_marco) ───────────────
  const linhaTempo = linhaTempoRows.map((m) => ({
    titulo: asString(m.titulo_evento),
    data: asString(m.data_marco),
    icone: m.icone ? asString(m.icone) : null,
  }))
  track('linhaTempo[].titulo', 'linha_tempo.titulo_evento', {
    existeNoBanco: linhaTempoRows.length > 0,
    chegouAoUnlock: linhaTempoRows.length > 0,
    chegouAoCtx: linhaTempo.some((x) => x.titulo),
    status: linhaTempoRows.length === 0 ? 'ausente' : 'ok',
    observacao: 'corrigido: titulo_evento/data_marco (era m.titulo/m.data → "")',
  })

  // ── Conquistas (CORRIGIDO — titulo_conquista / icone_url) ──────────────────
  const conquistas = conquistasRows.map((c) => ({
    titulo: asString(c.titulo_conquista),
    descricao: '', // coluna não existe no banco; mantém shape do ctx
    icone: c.icone_url ? asString(c.icone_url) : null,
  }))
  track('conquistas[].titulo', 'conquistas.titulo_conquista', {
    existeNoBanco: conquistasRows.length > 0,
    chegouAoUnlock: conquistasRows.length > 0,
    chegouAoCtx: conquistas.some((x) => x.titulo),
    status: conquistasRows.length === 0 ? 'ausente' : 'ok',
    observacao: 'corrigido: titulo_conquista/icone_url (era c.titulo/c.descricao → "")',
  })

  // ── Extras inativos por design (report marca 'descartado') ────────────────
  const signoDestinatario = presente.signo_destinatario
    ? asString(presente.signo_destinatario)
    : null
  const mapaUrl = presente.mapa_estrelas_url ? asString(presente.mapa_estrelas_url) : null
  track('extras.destino', 'presentes.signo_destinatario', {
    existeNoBanco: !!signoDestinatario,
    chegouAoUnlock: !!signoDestinatario,
    chegouAoCtx: false,
    status: signoDestinatario ? 'descartado' : 'ausente',
    observacao: 'inativo por design: mapper força ativo:false apesar do dado existir',
  })
  track('extras.mapaEstrelas', 'presentes.mapa_estrelas_url', {
    existeNoBanco: !!mapaUrl,
    chegouAoUnlock: !!mapaUrl,
    chegouAoCtx: false,
    status: mapaUrl ? 'descartado' : 'ausente',
    observacao: 'backend pronto, front ausente: nenhuma tela faz fetch',
  })

  // ── Proposta (tabela propostas; consumida pela tela quando ativa) ─────────
  const propostaTexto = proposta?.pergunta ? asString(proposta.pergunta) : ''
  track('extras.proposta.texto', 'propostas.pergunta', {
    existeNoBanco: !!proposta,
    chegouAoUnlock: !!proposta,
    chegouAoCtx: !!propostaTexto,
    status: !proposta ? 'ausente' : propostaTexto ? 'ok' : 'degradado',
  })

  // ── Monta o ctx (shape idêntico ao apiToContext de produção) ──────────────
  const ctx: PresenteContext = {
    criador: { nome: asString(presente.nome_criador), nascDiaMes: null },
    destinatario: { nome: asString(presente.nome_destinatario), apelido: null },
    universo: { principal: universoPrincipal, personalidades: [], hobbies: [] },
    historia: {
      marcaZero: asString(presente.marco_zero_data) || new Date().toISOString(),
      dataEntrega: null,
      comoConheceram,
      cidade,
      momentoTipo: null,
    },
    carta: {
      texto: asString(presente.carta_abertura_texto || presente.carta_texto),
      assinatura: asString(presente.carta_abertura_assinatura),
    },
    cartaFinal: {
      texto: asString(presente.carta_final_texto),
      assinatura: asString(presente.carta_final_assinatura),
    },
    galeria: { fotos: galeriaFotos },
    playlist: { items: playlistItems },
    flipCards: [],
    linhaTempo,
    conquistas,
    extras: {
      destino: { ativo: false, signoCriador: null, signoDestinatario: null },
      mapaEstrelas: { ativo: false, data: null },
      jogo: { ativo: false },
      proposta: {
        ativo: !!proposta,
        texto: proposta?.pergunta ? asString(proposta.pergunta) : null,
        tipo: ((proposta?.tipo as 'sim_nao' | 'pergunta_personalizada') ?? 'sim_nao'),
        jaRespondeu: false,
        resposta: null,
      },
      momentoFinal: { ativo: false },
    },
    meta: {
      versao: 'v2',
      hash: asString(presente.link_hash),
      criadoEm: asString(presente.created_at) || new Date().toISOString(),
    },
  }

  const obrigatorios = journeys.filter((j) =>
    ['carta.texto', 'galeria.fotos', 'historia.marcaZero', 'universo.principal'].some((k) =>
      j.campo.startsWith(k),
    ),
  )
  const ausentes = journeys.filter((j) => j.status === 'ausente').map((j) => j.campo)

  const statusGeral: InspectionReport['statusGeral'] = !contratoOk
    ? 'invalido'
    : journeys.some((j) => j.status === 'vazio' || j.status === 'descartado')
      ? 'parcial'
      : 'valido'

  const report: InspectionReport = {
    presenteId: ctx.meta.hash,
    universo: universoPrincipal,
    statusGeral,
    contratoOk,
    errosContrato,
    obrigatorios,
    derivados: [],
    entregaveis: journeys,
    ausentes,
    geradoEm: new Date().toISOString(),
  }

  return { ctx, report }
}
