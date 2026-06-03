import { describe, it, expect } from 'vitest'
import { normalizePresente } from '@/lib/presente/normalize'

// Payload representativo do que /api/presente/unlock retorna (safePresente + arrays).
// Usa os nomes de coluna REAIS do banco (db-types.ts / migration 006).
function makeUnlockPayload(overrides: Record<string, unknown> = {}) {
  return {
    presente: {
      id: 'p1',
      link_hash: 'hash123',
      nome_criador: 'Ana',
      nome_destinatario: 'Beto',
      config_universo: { universo_principal: 'gamer' },
      // história canônica nas colunas flat (pós read-switch); jsonb aposentado
      como_conheceram: 'numa LAN house',
      cidade_encontro: 'Recife',
      textos_abertos: {},
      metadados_casal: {},
      carta_abertura_texto: 'meu amor',
      carta_abertura_assinatura: 'Ana',
      carta_final_texto: 'pra sempre',
      carta_final_assinatura: 'A.',
      marco_zero_data: '2020-02-14',
      signo_destinatario: 'leão',
      mapa_estrelas_url: 'https://x/star.png',
      addon_momento_final: true,
      created_at: '2026-01-01T00:00:00Z',
    },
    fotos: [{ url_storage: 'https://x/1.jpg' }, { url_storage: 'https://x/2.jpg' }],
    playlist: { config: { tipo: 'manual', musicas_manuais: [{ titulo: 'Song', artista: 'Band' }] } },
    linha_tempo: [{ titulo_evento: 'Primeiro beijo', data_marco: '2020-03-01', icone: '💋' }],
    conquistas: [{ titulo_conquista: 'Mestres do role', icone_url: 'https://x/medal.png' }],
    proposta: { pergunta: 'Casa comigo?', label_sim: 'Sim!', label_nao: 'Não', tipo: 'sim_nao' },
    respostas_pergunta: null,
    ...overrides,
  }
}

describe('normalizePresente — correção dos bugs de chave', () => {
  it('linha do tempo lê titulo_evento/data_marco (não titulo/data)', () => {
    const { ctx } = normalizePresente(makeUnlockPayload())
    expect(ctx.linhaTempo).toHaveLength(1)
    expect(ctx.linhaTempo[0].titulo).toBe('Primeiro beijo')
    expect(ctx.linhaTempo[0].data).toBe('2020-03-01')
    expect(ctx.linhaTempo[0].icone).toBe('💋')
  })

  it('conquistas lê titulo_conquista/icone_url (não titulo/descricao)', () => {
    const { ctx } = normalizePresente(makeUnlockPayload())
    expect(ctx.conquistas[0].titulo).toBe('Mestres do role')
    expect(ctx.conquistas[0].icone).toBe('https://x/medal.png')
  })

  it('playlist achata config jsonb (objeto único) em items', () => {
    const { ctx } = normalizePresente(makeUnlockPayload())
    expect(ctx.playlist.items).toHaveLength(1)
    expect(ctx.playlist.items[0].titulo).toBe('Song')
    expect(ctx.playlist.items[0].artista).toBe('Band')
  })

  it('playlist link_unico expõe url_original como item', () => {
    const { ctx } = normalizePresente(
      makeUnlockPayload({
        playlist: { config: { tipo: 'link_unico', url_original: 'https://spotify/x' } },
      }),
    )
    expect(ctx.playlist.items[0].urlOriginal).toBe('https://spotify/x')
  })

  it('playlist youtube: monta deep-link, thumb e PRESERVA a mensagem', () => {
    const { ctx } = normalizePresente(
      makeUnlockPayload({
        playlist: {
          config: {
            tipo: 'youtube',
            faixas: [
              {
                youtube_id: 'dQw4w9WgXcQ',
                titulo: 'Yellow',
                artista: 'Coldplay',
                thumb_url: 'https://i.ytimg.com/y.jpg',
                mensagem: 'tocou no primeiro beijo',
              },
            ],
          },
        },
      }),
    )
    const item = ctx.playlist.items[0]
    expect(item.youtubeId).toBe('dQw4w9WgXcQ')
    expect(item.urlOriginal).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    expect(item.thumbUrl).toBe('https://i.ytimg.com/y.jpg')
    expect(item.mensagem).toBe('tocou no primeiro beijo')
  })

  it('playlist manual: preserva o "motivo" como mensagem (antes era descartado)', () => {
    const { ctx } = normalizePresente(
      makeUnlockPayload({
        playlist: {
          config: {
            tipo: 'manual',
            musicas_manuais: [{ titulo: 'Song', artista: 'Band', motivo: 'nossa música' }],
          },
        },
      }),
    )
    expect(ctx.playlist.items[0].mensagem).toBe('nossa música')
    expect(ctx.playlist.items[0].youtubeId).toBeNull()
  })

  it('história lê das colunas flat (canônico)', () => {
    const { ctx } = normalizePresente(makeUnlockPayload())
    expect(ctx.historia.comoConheceram).toBe('numa LAN house')
    expect(ctx.historia.cidade).toBe('Recife')
  })

  it('história IGNORA o jsonb homônimo (read-switch: flat-only, jsonb aposentado)', () => {
    const { ctx } = normalizePresente(
      makeUnlockPayload({
        presente: {
          ...makeUnlockPayload().presente,
          como_conheceram: 'no parquinho',
          cidade_encontro: 'Olinda',
          textos_abertos: { como_conheceram: 'IGNORAR jsonb' },
          metadados_casal: { cidade_encontro: 'IGNORAR jsonb' },
        },
      }),
    )
    expect(ctx.historia.comoConheceram).toBe('no parquinho')
    expect(ctx.historia.cidade).toBe('Olinda')
  })
})

describe('normalizePresente — campos básicos e shape', () => {
  it('mapeia nomes, universo e cartas corretamente', () => {
    const { ctx } = normalizePresente(makeUnlockPayload())
    expect(ctx.criador.nome).toBe('Ana')
    expect(ctx.destinatario.nome).toBe('Beto')
    expect(ctx.universo.principal).toBe('gamer')
    expect(ctx.carta.texto).toBe('meu amor')
    expect(ctx.cartaFinal.texto).toBe('pra sempre')
  })

  it('proposta ativa quando existe linha + add-on Momento Final; usa pergunta como texto', () => {
    const { ctx } = normalizePresente(makeUnlockPayload())
    expect(ctx.extras.proposta.ativo).toBe(true)
    expect(ctx.extras.proposta.texto).toBe('Casa comigo?')
  })

  it('proposta INATIVA quando o Momento Final (add-on) não foi comprado', () => {
    const { ctx } = normalizePresente(
      makeUnlockPayload({
        presente: { ...makeUnlockPayload().presente, addon_momento_final: false },
      }),
    )
    expect(ctx.extras.proposta.ativo).toBe(false)
  })

  it('proposta cai no fallback de momento_final_pergunta quando não há linha em propostas', () => {
    const { ctx } = normalizePresente(
      makeUnlockPayload({
        proposta: null,
        presente: {
          ...makeUnlockPayload().presente,
          addon_momento_final: true,
          momento_final_pergunta: 'Quer casar comigo?',
        },
      }),
    )
    expect(ctx.extras.proposta.ativo).toBe(true)
    expect(ctx.extras.proposta.texto).toBe('Quer casar comigo?')
  })

  it('proposta surfaça a resposta do destinatário', () => {
    const { ctx } = normalizePresente(
      makeUnlockPayload({
        presente: { ...makeUnlockPayload().presente, addon_momento_final: true },
        proposta: { pergunta: 'Casa comigo?', resposta: 'sim' },
      }),
    )
    expect(ctx.extras.proposta.jaRespondeu).toBe(true)
    expect(ctx.extras.proposta.resposta).toBe('sim')
  })

  it('extras inativos por design permanecem ativo:false (runtime preservado)', () => {
    const { ctx } = normalizePresente(makeUnlockPayload())
    expect(ctx.extras.destino.ativo).toBe(false)
    expect(ctx.extras.mapaEstrelas.ativo).toBe(false)
    expect(ctx.extras.jogo.ativo).toBe(false)
    expect(ctx.extras.momentoFinal.ativo).toBe(false)
    expect(ctx.flipCards).toEqual([])
  })

  it('céu estelar ATIVO + parseia URLs quando add-on comprado', () => {
    const { ctx } = normalizePresente(
      makeUnlockPayload({
        presente: {
          ...makeUnlockPayload().presente,
          addon_ceu_estelar: true,
          mapa_estrelas_url: JSON.stringify({ stars: 'https://x/stars.png', moon: 'https://x/moon.png' }),
        },
      }),
    )
    expect(ctx.extras.mapaEstrelas.ativo).toBe(true)
    expect(ctx.extras.mapaEstrelas.starUrl).toBe('https://x/stars.png')
    expect(ctx.extras.mapaEstrelas.moonUrl).toBe('https://x/moon.png')
  })

  it('céu estelar INATIVO quando add-on não comprado (mesmo com imagem gerada)', () => {
    const { ctx } = normalizePresente(
      makeUnlockPayload({
        presente: {
          ...makeUnlockPayload().presente,
          addon_ceu_estelar: false,
          mapa_estrelas_url: JSON.stringify({ stars: 'https://x/stars.png', moon: '' }),
        },
      }),
    )
    expect(ctx.extras.mapaEstrelas.ativo).toBe(false)
  })

  it('é serializável (sem funções/undefined no topo) — segurança RSC', () => {
    const { ctx } = normalizePresente(makeUnlockPayload())
    expect(() => JSON.parse(JSON.stringify(ctx))).not.toThrow()
  })
})

describe('normalizePresente — report de inspeção', () => {
  it('marca mapaEstrelas como descartado quando há imagem mas sem add-on', () => {
    const { report } = normalizePresente(makeUnlockPayload())
    const mapa = report.entregaveis.find((j) => j.campo === 'extras.mapaEstrelas')
    expect(mapa?.status).toBe('descartado')
  })

  it('destino: ausente sem resultado; ativo só com plano 2+ + módulo + 2 signos + resultado', () => {
    const r1 = normalizePresente(makeUnlockPayload())
    expect(r1.report.entregaveis.find((j) => j.campo === 'extras.destino')?.status).toBe('ausente')
    expect(r1.ctx.extras.destino.ativo).toBe(false)

    const r2 = normalizePresente(
      makeUnlockPayload({
        presente: {
          ...makeUnlockPayload().presente,
          plano_tipo: 2,
          signo_criador: 'Sagitário',
          signo_destinatario: 'Áries',
          modulos_ativos: { modo_destino: true },
          destino_resultado: { score: 92, leitura: 'Vocês combinam demais.' },
        },
      }),
    )
    expect(r2.ctx.extras.destino.ativo).toBe(true)
    expect(r2.ctx.extras.destino.score).toBe(92)
    expect(r2.ctx.extras.destino.leitura).toBe('Vocês combinam demais.')
  })

  it('statusGeral = parcial quando há descartados', () => {
    const { report } = normalizePresente(makeUnlockPayload())
    expect(report.contratoOk).toBe(true)
    expect(report.statusGeral).toBe('parcial')
  })

  it('linha/conquistas/playlist chegam ao ctx (chegouAoCtx = true)', () => {
    const { report } = normalizePresente(makeUnlockPayload())
    const lt = report.entregaveis.find((j) => j.campo === 'linhaTempo[].titulo')
    const cq = report.entregaveis.find((j) => j.campo === 'conquistas[].titulo')
    const pl = report.entregaveis.find((j) => j.campo === 'playlist.items')
    expect(lt?.chegouAoCtx).toBe(true)
    expect(cq?.chegouAoCtx).toBe(true)
    expect(pl?.chegouAoCtx).toBe(true)
  })

  it('payload fora do contrato → statusGeral invalido, sem lançar', () => {
    const { report, ctx } = normalizePresente({ foo: 'bar' })
    expect(report.contratoOk).toBe(false)
    expect(report.statusGeral).toBe('invalido')
    expect(ctx.criador.nome).toBe('') // fallback tolerante, não quebra
  })

  it('matriz inclui cartas, nomes e universo (campos consumidos pela tela)', () => {
    const { report } = normalizePresente(makeUnlockPayload())
    const campos = report.entregaveis.map((j) => j.campo)
    expect(campos).toContain('carta.texto')
    expect(campos).toContain('cartaFinal.texto')
    expect(campos).toContain('criador.nome')
    expect(campos).toContain('destinatario.nome')
    expect(campos).toContain('universo.principal')
    expect(campos).toContain('historia.marcaZero')
    expect(campos).toContain('extras.proposta.texto')

    const carta = report.entregaveis.find((j) => j.campo === 'carta.texto')
    expect(carta?.status).toBe('ok')
    expect(carta?.consumidoPelaTela).toBe(true)
  })

  it('carta ausente entra em report.obrigatorios como ausente', () => {
    const { report } = normalizePresente(
      makeUnlockPayload({
        presente: { ...makeUnlockPayload().presente, carta_abertura_texto: '', carta_texto: '' },
      }),
    )
    const carta = report.obrigatorios.find((j) => j.campo === 'carta.texto')
    expect(carta?.status).toBe('ausente')
    expect(report.ausentes).toContain('carta.texto')
  })

  it('campos ausentes entram em report.ausentes', () => {
    const { report } = normalizePresente(
      makeUnlockPayload({ linha_tempo: [], conquistas: [], playlist: null }),
    )
    expect(report.ausentes).toContain('linhaTempo[].titulo')
    expect(report.ausentes).toContain('conquistas[].titulo')
    expect(report.ausentes).toContain('playlist.items')
  })
})

describe('normalizePresente — F9: guarda de prontidão (R1/R2)', () => {
  it('prontoParaPublicar=true mesmo com descartado, se obrigatórios presentes (selos separados)', () => {
    const { report } = normalizePresente(makeUnlockPayload())
    expect(report.contratoOk).toBe(true)
    expect(report.statusGeral).toBe('parcial') // mapaEstrelas descartado
    expect(report.prontoParaPublicar).toBe(true) // mas todos obrigatórios presentes
  })

  it('(R1) obrigatório ausente rebaixa p/ parcial e bloqueia publicação', () => {
    const { report } = normalizePresente(
      makeUnlockPayload({
        presente: { ...makeUnlockPayload().presente, carta_abertura_texto: '', carta_texto: '' },
      }),
    )
    expect(report.prontoParaPublicar).toBe(false)
    expect(report.statusGeral).not.toBe('valido')
  })

  it('(R2) universo musica exige playlist.items', () => {
    const base = makeUnlockPayload({
      presente: { ...makeUnlockPayload().presente, config_universo: { universo_principal: 'musica' } },
    })
    // com playlist → pronto
    expect(normalizePresente(base).report.prontoParaPublicar).toBe(true)
    // sem playlist → bloqueia (obrigatório do universo)
    const semPlaylist = normalizePresente({ ...base, playlist: null })
    expect(semPlaylist.report.prontoParaPublicar).toBe(false)
    expect(semPlaylist.report.ausentes).toContain('playlist.items')
  })

  it('contrato inválido → prontoParaPublicar false', () => {
    const { report } = normalizePresente({ foo: 'bar' })
    expect(report.contratoOk).toBe(false)
    expect(report.prontoParaPublicar).toBe(false)
  })
})
