/**
 * Seed de um PRESENTE-BASE completo (schema atual: presentes + tabelas-filhas).
 *
 * Preenche TODOS os entregáveis que o inspecionar lê, num presente que já
 * existe (default: o presente de teste b4329eaf…). É idempotente: roda quantas
 * vezes quiser (apaga e recria as linhas-filhas).
 *
 * Uso:
 *   node scripts/seed-presente-teste.mjs               # usa o id default
 *   node scripts/seed-presente-teste.mjs <presente_id> # outro presente
 *
 * A service_role key NUNCA é hardcodada: você passa via env na hora de rodar.
 *   SUPABASE_SERVICE_ROLE_KEY="<sua-key>" node scripts/seed-presente-teste.mjs
 * (pegue em Supabase → Settings → API → service_role, ou no env da Vercel.)
 * A URL é a pública do projeto (não é segredo); dá pra sobrescrever com
 * SUPABASE_URL=... se precisar.
 */
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dibjfokbnhocuiampwug.supabase.co'
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SERVICE_KEY) {
  console.error('❌ Faltou SUPABASE_SERVICE_ROLE_KEY no ambiente.')
  console.error('   Rode: SUPABASE_SERVICE_ROLE_KEY="<sua-key>" node scripts/seed-presente-teste.mjs')
  process.exit(1)
}

const PRESENTE_ID = process.argv[2] || 'b4329eaf-1294-4121-92bc-3f7120abd0a3'
const db = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

const COMO_CONHECERAM = 'A gente se conheceu num show de uma banda que os dois amavam, e nunca mais largou a mão.'
const CIDADE = 'São Paulo, SP'

// ── Dados do presente (colunas de `presentes`) ─────────────────────────────
const presenteUpdate = {
  nome_criador: 'Carol',
  nome_destinatario: 'Amor',
  config_universo: { universo_principal: 'musica', universos_secundarios: ['gamer'] },

  // Cartas (v2)
  carta_abertura_texto:
    'Meu amor,\n\nEsse presente é um pedacinho de tudo o que a gente viveu. Cada música, cada foto, cada risada — guardei tudo aqui pra te lembrar do quanto você é importante pra mim.\n\nAperta o play e vem comigo.',
  carta_abertura_assinatura: 'Com todo o meu amor, Carol',
  carta_final_texto:
    'Chegou ao fim, mas a nossa história continua. Obrigada por ser a minha pessoa favorita no mundo inteiro. Eu te escolho, todos os dias.',
  carta_final_assinatura: 'Pra sempre, Carol',

  // História — grava no jsonb (que o normalize lê) E na flat (que o wizard grava)
  textos_abertos: { como_conheceram: COMO_CONHECERAM },
  como_conheceram: COMO_CONHECERAM,
  metadados_casal: {
    cidade_encontro: CIDADE,
    hobbies: ['anime', 'shows', 'viajar'],
    personalidades: ['Aventureiro(a)', 'Romântico(a)'],
    estilo_ambiente: 'campo',
  },
  cidade_encontro: CIDADE,
  marco_zero_data: '2022-02-14',

  // Modo Destino (gate: plano>=2 + modo_destino + 2 signos + destino_resultado)
  plano_tipo: 2,
  signo_criador: 'Gêmeos',
  signo_destinatario: 'Leão',
  modulos_ativos: { modo_destino: true, jogo: true },
  destino_resultado: {
    score: 92,
    leitura:
      'Gêmeos e Leão formam um par que brilha junto: a curiosidade de um encontra o calor do outro. Vocês se completam na intensidade.',
  },

  // Momento Final / Proposta (gate: addon_momento_final) — conteúdo na tabela propostas
  addon_momento_final: true,
  momento_final_pergunta: 'Quer namorar comigo, oficialmente e pra sempre?',
  momento_final_label_sim: 'Sim, mil vezes sim!',
  momento_final_label_nao: 'Preciso pensar…',

  // Céu Estelar (gate: addon_ceu_estelar) — URLs placeholder só pra inspeção
  addon_ceu_estelar: true,
  mapa_estrelas_url: JSON.stringify({
    stars: 'https://placehold.co/600x400/0d0d0f/ffffff?text=Mapa+das+Estrelas',
    moon: 'https://placehold.co/160x160/0d0d0f/ffffff?text=Lua',
  }),

  progresso_jogo: 1,
}

const YT = (id) => ({ youtube_id: id, thumb_url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` })
const playlistConfig = {
  tipo: 'youtube',
  faixas: [
    { titulo: 'Perfect', artista: 'Ed Sheeran', ...YT('2Vv-BfVoq4g'), mensagem: 'A música que tocava quando te vi pela primeira vez.' },
    { titulo: 'All of Me', artista: 'John Legend', ...YT('450p7goxZqg'), mensagem: 'Pra todas as nossas madrugadas.' },
    { titulo: 'A Thousand Years', artista: 'Christina Perri', ...YT('rtOvBOTyX00'), mensagem: 'Porque eu te esperaria mil anos.' },
  ],
}

const fotos = [
  { url_storage: 'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=800&q=80', tipo: 'galeria', ordem: 0, legenda: 'Nosso primeiro encontro' },
  { url_storage: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a1f?w=800&q=80', tipo: 'galeria', ordem: 1, legenda: 'Viagem ao litoral' },
  { url_storage: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&q=80', tipo: 'galeria', ordem: 2, legenda: 'Aniversário de namoro' },
]

// data_marco é coluna `date` no banco → precisa de ISO (YYYY-MM-DD).
const linhaTempo = [
  { data_marco: '2022-02-14', titulo_evento: 'O show onde tudo começou', icone: '🎶', ordem: 0 },
  { data_marco: '2022-06-20', titulo_evento: 'Primeira viagem juntos', icone: '✈️', ordem: 1 },
  { data_marco: '2022-12-31', titulo_evento: 'Primeiro Réveillon a dois', icone: '🎆', ordem: 2 },
  { data_marco: '2023-02-14', titulo_evento: 'Um ano de nós', icone: '💍', ordem: 3 },
]

const conquistas = [
  { titulo_conquista: 'Primeiro "eu te amo"', is_personalizada: true, icone_url: null },
  { titulo_conquista: 'Primeira viagem internacional', is_personalizada: true, icone_url: null },
  { titulo_conquista: 'Mudamos pra mesma casa', is_personalizada: true, icone_url: null },
]

const proposta = {
  pergunta: 'Quer namorar comigo, oficialmente e pra sempre?',
  label_sim: 'Sim, mil vezes sim!',
  label_nao: 'Preciso pensar…',
  foi_respondida: false,
  resposta: null,
}

async function main() {
  console.log(`\n🎁 Preenchendo presente ${PRESENTE_ID}…\n`)

  // 0. Confere que o presente existe
  const { data: existe, error: e0 } = await db.from('presentes').select('id').eq('id', PRESENTE_ID).maybeSingle()
  if (e0) throw new Error(`Erro ao buscar presente: ${e0.message}`)
  if (!existe) throw new Error(`Presente ${PRESENTE_ID} não existe. Passe um id válido como argumento.`)

  // 1. Atualiza colunas do presente
  const { error: e1 } = await db.from('presentes').update(presenteUpdate).eq('id', PRESENTE_ID)
  if (e1) throw new Error(`Erro ao atualizar presente: ${e1.message}`)
  console.log('✓ presentes: cartas, história, signos, destino, add-ons')

  // 2. Tabelas-filhas (idempotente: apaga + recria)
  const filhas = [
    ['fotos', fotos],
    ['playlist_items', [{ config: playlistConfig, ordem: 0 }]],
    ['linha_tempo', linhaTempo],
    ['conquistas', conquistas],
    ['propostas', [proposta]],
  ]
  for (const [tabela, linhas] of filhas) {
    const { error: del } = await db.from(tabela).delete().eq('presente_id', PRESENTE_ID)
    if (del) throw new Error(`Erro ao limpar ${tabela}: ${del.message}`)
    const rows = linhas.map((l) => ({ presente_id: PRESENTE_ID, ...l }))
    const { error: ins } = await db.from(tabela).insert(rows)
    if (ins) throw new Error(`Erro ao inserir ${tabela}: ${ins.message}`)
    console.log(`✓ ${tabela}: ${rows.length} linha(s)`)
  }

  console.log('\n✅ Presente-base completo!')
  console.log(`   Inspecionar: /admin/projetos/${PRESENTE_ID}/inspecionar`)
}

main().catch((err) => {
  console.error('\n❌ Falha no seed:', err.message)
  process.exit(1)
})
