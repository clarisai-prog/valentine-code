import { describe, it, expect } from 'vitest'
import { normalizePresente } from '@/lib/presente/normalize'

/**
 * GOLDEN-MASTER do contrato (F0 do plano de refatoração de schema).
 *
 * Congela o shape COMPLETO de `ctx` + `report` para 4 fixtures estáticas
 * (offline — sem seed/DB, satisfaz o blocker B2). Qualquer fase F1–F10 que
 * mude o contrato sem querer aparece como diff de snapshot. Mudanças
 * INTENCIONAIS (ex.: F1 remove o fallback v1) atualizam o snapshot de propósito
 * (`vitest -u`) e ficam revisáveis no diff.
 *
 * Determinismo: todo fixture fornece `marco_zero_data` + `created_at` (senão
 * `normalize` cai em `new Date()`); `report.geradoEm` é sanitizado.
 */

const ISO = '2026-01-01T00:00:00Z'

/** report tem geradoEm dinâmico — substitui por sentinela p/ snapshot estável. */
function snap(out: ReturnType<typeof normalizePresente>) {
  return { ctx: out.ctx, report: { ...out.report, geradoEm: '<geradoEm>' } }
}

// ── Fixtures ────────────────────────────────────────────────────────────────

/** Presente VAZIO: escalares mínimos, zero conteúdo, zero add-ons. */
function fixtureVazio() {
  return {
    presente: {
      id: 'p-vazio',
      link_hash: 'hashvazio',
      nome_criador: 'Ana',
      nome_destinatario: 'Beto',
      config_universo: { universo_principal: 'musica' },
      textos_abertos: {},
      metadados_casal: {},
      marco_zero_data: '2020-02-14',
      created_at: ISO,
    },
    fotos: [],
    playlist: null,
    linha_tempo: [],
    conquistas: [],
    proposta: null,
    respostas_pergunta: null,
  }
}

/** Presente COMPLETO em v2: cartas v2, conteúdo em todas as tabelas-filhas. */
function fixtureCompleto() {
  return {
    presente: {
      id: 'p-completo',
      link_hash: 'hashcompleto',
      nome_criador: 'Ana',
      nome_destinatario: 'Beto',
      config_universo: { universo_principal: 'gamer' },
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
      created_at: ISO,
    },
    fotos: [{ url_storage: 'https://x/1.jpg' }, { url_storage: 'https://x/2.jpg' }],
    playlist: { config: { tipo: 'manual', musicas_manuais: [{ titulo: 'Song', artista: 'Band', motivo: 'nossa música' }] } },
    linha_tempo: [{ titulo_evento: 'Primeiro beijo', data_marco: '2020-03-01', icone: '💋' }],
    conquistas: [{ titulo_conquista: 'Mestres do role', icone_url: 'https://x/medal.png' }],
    proposta: { pergunta: 'Casa comigo?', label_sim: 'Sim!', label_nao: 'Não', tipo: 'sim_nao' },
    respostas_pergunta: null,
  }
}

/**
 * Presente LEGADO v1: carta_texto/assinatura v1 (sem v2), história nas colunas
 * flat, data_especial em vez de momento_*. Congela o comportamento de fallback
 * v1 ANTES das fases F1/F2/F5 — para que a remoção do legado seja um diff visível.
 */
function fixtureLegadoV1() {
  return {
    presente: {
      id: 'p-legado',
      link_hash: 'hashlegado',
      nome_criador: 'Carla',
      nome_destinatario: 'Davi',
      config_universo: { universo_principal: 'viagem' },
      textos_abertos: {},
      metadados_casal: {},
      como_conheceram: 'no aeroporto',
      cidade_encontro: 'Lisboa',
      // pós-030: a carta v1 foi backfillada p/ v2 (carta_texto ainda existe, drop=F10)
      carta_abertura_texto: 'carta antiga',
      carta_abertura_assinatura: 'C.',
      carta_texto: 'carta antiga',
      carta_assinatura: 'C.',
      marco_zero_data: '2019-07-01',
      created_at: ISO,
    },
    fotos: [{ url_storage: 'https://x/old.jpg' }],
    playlist: null,
    linha_tempo: [],
    conquistas: [],
    proposta: null,
    respostas_pergunta: null,
  }
}

/** Presente com ADD-ONS: céu estelar + destino + momento final, gates ligados. */
function fixtureComAddons() {
  return {
    presente: {
      id: 'p-addons',
      link_hash: 'hashaddons',
      nome_criador: 'Ana',
      nome_destinatario: 'Beto',
      config_universo: { universo_principal: 'estrelas' },
      como_conheceram: 'num festival',
      cidade_encontro: 'São Paulo',
      textos_abertos: {},
      metadados_casal: {},
      carta_abertura_texto: 'minha estrela',
      carta_abertura_assinatura: 'Ana',
      marco_zero_data: '2021-05-20',
      plano_tipo: 2,
      signo_criador: 'Sagitário',
      signo_destinatario: 'Áries',
      modulos_ativos: { modo_destino: true },
      destino_resultado: { score: 92, leitura: 'Vocês combinam demais.' },
      addon_ceu_estelar: true,
      addon_momento_final: true,
      mapa_estrelas_url: JSON.stringify({ stars: 'https://x/stars.png', moon: 'https://x/moon.png' }),
      created_at: ISO,
    },
    fotos: [],
    playlist: null,
    linha_tempo: [{ titulo_evento: 'Primeiro show juntos', data_marco: '2021-06-01', icone: '🎶' }],
    conquistas: [],
    proposta: { pergunta: 'Quer casar comigo?', tipo: 'sim_nao', resposta: 'sim' },
    respostas_pergunta: null,
  }
}

// ── Snapshots ───────────────────────────────────────────────────────────────

describe('normalizePresente — GOLDEN-MASTER do contrato', () => {
  it('fixture VAZIO: ctx + report congelados', () => {
    expect(snap(normalizePresente(fixtureVazio()))).toMatchSnapshot()
  })

  it('fixture COMPLETO (v2): ctx + report congelados', () => {
    expect(snap(normalizePresente(fixtureCompleto()))).toMatchSnapshot()
  })

  it('fixture LEGADO v1: ctx + report congelados (fallback v1 pré-F1/F2/F5)', () => {
    expect(snap(normalizePresente(fixtureLegadoV1()))).toMatchSnapshot()
  })

  it('fixture COM ADD-ONS: ctx + report congelados', () => {
    expect(snap(normalizePresente(fixtureComAddons()))).toMatchSnapshot()
  })
})
