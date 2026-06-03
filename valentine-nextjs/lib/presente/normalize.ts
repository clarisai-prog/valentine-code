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
import { isConsumidoPelaTela, obrigatoriosPara } from './inspection'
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

/** Parse do mapa_estrelas_url: JSON { stars, moon } ou URL direta (legado). */
function parseMapaUrls(raw: string | null): { stars: string | null; moon: string | null } {
  if (!raw) return { stars: null, moon: null }
  try {
    const p = JSON.parse(raw) as { stars?: unknown; moon?: unknown }
    if (p && typeof p === 'object') {
      return { stars: p.stars ? asString(p.stars) : null, moon: p.moon ? asString(p.moon) : null }
    }
  } catch {
    if (raw.startsWith('http')) return { stars: raw, moon: null }
  }
  return { stars: null, moon: null }
}

type PlaylistItem = {
  titulo: string
  artista: string
  urlOriginal: string
  youtubeId: string | null
  thumbUrl: string | null
  mensagem: string | null
}

/** Achata o `config` jsonb da playlist (discriminated union) numa lista uniforme.
 *  Tolera shapes antigos (link_unico/playlist_pronta/manual) para não quebrar
 *  presentes já criados; o shape novo é `youtube` (faixas com mensagem). */
function flattenPlaylist(config: Record<string, unknown> | null): PlaylistItem[] {
  if (!config) return []
  const c = config as Partial<PlaylistConfig> & Record<string, unknown>
  if (c.tipo === 'youtube' && Array.isArray(c.faixas)) {
    return c.faixas.map((f): PlaylistItem => {
      const id = f?.youtube_id ? asString(f.youtube_id) : null
      return {
        titulo: asString(f?.titulo),
        artista: asString(f?.artista),
        urlOriginal: id ? `https://www.youtube.com/watch?v=${id}` : '',
        youtubeId: id,
        thumbUrl: f?.thumb_url ? asString(f.thumb_url) : null,
        mensagem: f?.mensagem ? asString(f.mensagem) : null,
      }
    })
  }
  if (c.tipo === 'manual' && Array.isArray(c.musicas_manuais)) {
    return c.musicas_manuais.map((m): PlaylistItem => ({
      titulo: asString(m?.titulo),
      artista: asString(m?.artista),
      urlOriginal: '',
      youtubeId: null,
      thumbUrl: null,
      // CORRIGIDO: preserva o "porquê" (motivo) como mensagem (antes era descartado).
      mensagem: m?.motivo ? asString(m.motivo) : null,
    }))
  }
  if (c.tipo === 'link_unico' || c.tipo === 'playlist_pronta') {
    // Sem faixas individuais; expõe a URL como único item.
    return [{ titulo: '', artista: '', urlOriginal: asString(c.url_original), youtubeId: null, thumbUrl: null, mensagem: null }]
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
  // Proposta = Momento Final (sim/não), tabela `propostas` — fonte canônica da
  // resposta (família H). NÃO confundir com `data.respostas_pergunta`: essa é de
  // OUTRA feature (pergunta_personalizada, formatos sim_nao/texto_livre/multipla),
  // mutuamente exclusiva com a proposta (ver wizard/etapa-1-5/modulos). O unlock
  // devolve as duas porque um presente pode ter UMA ou OUTRA; aqui o motor só
  // materializa a proposta. (Não unificar nem dropar — são features distintas.)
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

  // ── Perfil do casal (família D): personalidades/hobbies/estilo do metadados_casal ──
  // (F3) Antes hardcoded [] no ctx → invisível à matriz E aos prompts da IA.
  // Extração inline (sem catálogo) p/ não inchar o bundle da experiência; a
  // tradução id→label fica no helper server-side perfilCasal.ts (só nos prompts).
  const metaPerfil = (presente.metadados_casal as Record<string, unknown> | null) ?? {}
  const toStrArray = (v: unknown): string[] =>
    Array.isArray(v) ? v.map(asString).filter(Boolean) : []
  const personalidades = toStrArray(metaPerfil.personalidades)
  const hobbies = toStrArray(metaPerfil.hobbies)
  const estiloAmbiente = pickJsonString(metaPerfil, 'estilo_ambiente')
  const temPerfil = personalidades.length > 0 || hobbies.length > 0 || !!estiloAmbiente
  track('universo.perfil', 'metadados_casal.{personalidades,hobbies,estilo_ambiente} (jsonb)', {
    existeNoBanco: temPerfil,
    chegouAoUnlock: temPerfil,
    chegouAoCtx: temPerfil,
    status: temPerfil ? 'ok' : 'ausente',
    observacao: 'perfil do casal — alimenta os prompts da IA (linha do tempo, cartas, destino)',
  })
  // Read-switch: canônico v2 puro (carta_texto v1 backfillado em 030, 0 divergências).
  const cartaTexto = asString(presente.carta_abertura_texto)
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

  // ── História: canônico = coluna flat (read-switch) ────────────────────────
  // (F2 + read-switch) O wizard grava nas colunas flat; o jsonb homônimo era
  // resíduo v1, já backfillado em 031 (0 divergências) → fallback removido.
  const comoConheceram = asString(presente.como_conheceram)
  const cidade = asString(presente.cidade_encontro)
  track('historia.comoConheceram', 'presentes.como_conheceram (flat)', {
    existeNoBanco: !!comoConheceram,
    chegouAoUnlock: !!comoConheceram,
    chegouAoCtx: !!comoConheceram,
    status: comoConheceram ? 'ok' : 'ausente',
    observacao: 'lê a coluna flat como_conheceram (jsonb legado aposentado)',
  })
  track('historia.cidade', 'presentes.cidade_encontro (flat)', {
    existeNoBanco: !!cidade,
    chegouAoUnlock: !!cidade,
    chegouAoCtx: !!cidade,
    status: cidade ? 'ok' : 'ausente',
    observacao: 'lê a coluna flat cidade_encontro (jsonb legado aposentado)',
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
    observacao: 'config jsonb: shape youtube (faixas+mensagem) ou legado (manual/link); mensagem preservada',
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
  // ── Modo Destino (gate: plano 2+ E modulos_ativos.modo_destino E 2 signos) ──
  // Resultado (score + leitura) é materializado em destino_resultado pelo
  // /api/gerar-destino; o normalize só expõe (gated), não recalcula.
  const signoCriador = presente.signo_criador ? asString(presente.signo_criador) : null
  const signoDestinatario = presente.signo_destinatario ? asString(presente.signo_destinatario) : null
  const planoTipo = Number(presente.plano_tipo ?? 1)
  const modoDestinoLigado =
    (presente.modulos_ativos as Record<string, unknown> | null)?.modo_destino !== false
  const destinoResult = (presente.destino_resultado ?? null) as { score?: number; leitura?: string } | null
  const destinoAtivo =
    planoTipo >= 2 && modoDestinoLigado && !!signoCriador && !!signoDestinatario && !!destinoResult
  const mapaUrl = presente.mapa_estrelas_url ? asString(presente.mapa_estrelas_url) : null
  track('extras.destino', 'destino_resultado (gate: plano 2+ + modo_destino + 2 signos)', {
    existeNoBanco: !!destinoResult,
    chegouAoUnlock: !!destinoResult,
    chegouAoCtx: destinoAtivo,
    status: !destinoResult ? 'ausente' : destinoAtivo ? 'ok' : 'descartado',
    observacao: destinoAtivo
      ? 'gate ok (plano 2+, módulo, 2 signos)'
      : destinoResult
        ? 'gerado, mas gate fecha (plano/módulo)'
        : 'ainda não gerado (/api/gerar-destino)',
  })

  // ── Céu Estelar (gate: addon_ceu_estelar) ────────────────────────────────
  // mapa_estrelas_url cacheia { stars, moon } (JSON) ou URL direta (legado).
  // Gerado sob demanda pelo dashboard via /api/mapa-estrelas (salva no banco).
  const addonCeuEstelar = presente.addon_ceu_estelar === true
  const { stars: ceuStarUrl, moon: ceuMoonUrl } = parseMapaUrls(mapaUrl)
  track('extras.mapaEstrelas', 'presentes.mapa_estrelas_url (gate: addon_ceu_estelar)', {
    existeNoBanco: !!ceuStarUrl,
    chegouAoUnlock: !!ceuStarUrl,
    chegouAoCtx: addonCeuEstelar && !!ceuStarUrl,
    status: !ceuStarUrl ? 'ausente' : addonCeuEstelar ? 'ok' : 'descartado',
    observacao: addonCeuEstelar
      ? 'gate: Céu Estelar (add-on) ativo'
      : ceuStarUrl
        ? 'gerado, mas add-on Céu Estelar não comprado → inativo'
        : 'ainda não gerado (dashboard dispara /api/mapa-estrelas)',
  })

  // ── Jogo (Love Quest, add-on; gate canônico: addon_jogo) ──────────────────
  // (F4) Fonte ÚNICA = coluna addon_jogo (o wizard grava via addon_jornada).
  // NÃO é modulos_ativos.jogo (essa chave nunca é escrita — phantom).
  // A ATIVAÇÃO da TelaJogo depende da Etapa 3 da integração iframe (passar ?u= +
  // handshake do bridge — ver love-game/notas/PENDENCIAS.md); por isso o ctx
  // mantém jogo.ativo:false mesmo quando o add-on foi comprado.
  const addonJogo = presente.addon_jogo === true
  track('extras.jogo', 'presentes.addon_jogo (gate: add-on Jornada Jogável)', {
    existeNoBanco: addonJogo,
    chegouAoUnlock: addonJogo,
    chegouAoCtx: false, // tela ainda não ativada (Etapa 3 pendente)
    status: addonJogo ? 'descartado' : 'ausente',
    observacao: addonJogo
      ? 'add-on comprado; TelaJogo pendente da Etapa 3 (integração iframe) → inativo'
      : 'add-on Jornada Jogável não comprado',
  })

  // ── Proposta / Momento Final (gate: addon_momento_final) ──────────────────
  // Conteúdo na tabela propostas; fallback pras colunas flat momento_final_*
  // (presentes legados). Só ATIVA quando o add-on Momento Final foi comprado.
  const addonMomentoFinal = presente.addon_momento_final === true
  const propostaPergunta = proposta?.pergunta ? asString(proposta.pergunta) : ''
  const momentoFinalPergunta = asString(presente.momento_final_pergunta)
  const perguntaFinal = propostaPergunta || momentoFinalPergunta
  const respostaProposta = proposta?.resposta ? asString(proposta.resposta) : ''
  track('extras.proposta.texto', 'propostas.pergunta | momento_final_pergunta (gate: addon_momento_final)', {
    existeNoBanco: !!perguntaFinal,
    chegouAoUnlock: !!perguntaFinal,
    chegouAoCtx: addonMomentoFinal && !!perguntaFinal,
    status: !perguntaFinal ? 'ausente' : addonMomentoFinal ? 'ok' : 'descartado',
    observacao: addonMomentoFinal
      ? 'gate: Momento Final (add-on) ativo'
      : 'pergunta existe, mas Momento Final (add-on) não comprado → inativo',
  })

  // ── Monta o ctx (shape idêntico ao apiToContext de produção) ──────────────
  const ctx: PresenteContext = {
    criador: { nome: asString(presente.nome_criador), nascDiaMes: null },
    destinatario: { nome: asString(presente.nome_destinatario), apelido: null },
    universo: { principal: universoPrincipal, personalidades, hobbies, estiloAmbiente },
    historia: {
      marcaZero: asString(presente.marco_zero_data) || new Date().toISOString(),
      dataEntrega: null,
      comoConheceram,
      cidade,
      momentoTipo: null,
    },
    carta: {
      texto: cartaTexto, // read-switch: v2 puro (já rastreado/computado acima)
      assinatura: cartaAssinatura,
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
      destino: {
        ativo: destinoAtivo,
        signoCriador,
        signoDestinatario,
        score: destinoResult?.score,
        leitura: destinoResult?.leitura ?? null,
      },
      mapaEstrelas: {
        ativo: addonCeuEstelar && !!ceuStarUrl,
        data: marcoZero || null,
        starUrl: ceuStarUrl,
        moonUrl: ceuMoonUrl,
      },
      jogo: { ativo: false }, // gate canônico = addon_jogo (addonJogo); ativar a tela = Etapa 3 (love-game PENDENCIAS)
      proposta: {
        ativo: addonMomentoFinal && !!perguntaFinal,
        texto: perguntaFinal || null,
        tipo: 'sim_nao',
        jaRespondeu: !!respostaProposta,
        resposta: respostaProposta || null,
      },
      momentoFinal: { ativo: false },
    },
    meta: {
      versao: 'v2',
      hash: asString(presente.link_hash),
      criadoEm: asString(presente.created_at) || new Date().toISOString(),
    },
  }

  const camposObrigatorios = obrigatoriosPara(universoPrincipal)
  const obrigatorios = journeys.filter((j) =>
    camposObrigatorios.some((k) => j.campo.startsWith(k)),
  )
  const ausentes = journeys.filter((j) => j.status === 'ausente').map((j) => j.campo)
  // (R1) Um OBRIGATÓRIO ausente impede publicar e rebaixa o status geral —
  // antes só 'vazio'/'descartado' rebaixavam, então um presente sem carta podia
  // aparecer como 'valido'.
  const obrigatorioAusente = obrigatorios.some((j) => j.status === 'ausente')

  const statusGeral: InspectionReport['statusGeral'] = !contratoOk
    ? 'invalido'
    : obrigatorioAusente || journeys.some((j) => j.status === 'vazio' || j.status === 'descartado')
      ? 'parcial'
      : 'valido'

  const prontoParaPublicar = contratoOk && !obrigatorioAusente

  const report: InspectionReport = {
    presenteId: ctx.meta.hash,
    universo: universoPrincipal,
    statusGeral,
    contratoOk,
    prontoParaPublicar,
    errosContrato,
    obrigatorios,
    derivados: [],
    entregaveis: journeys,
    ausentes,
    geradoEm: new Date().toISOString(),
  }

  return { ctx, report }
}
