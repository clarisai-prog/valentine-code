/**
 * Migração: schema legado (projects, project_sections, project_acceptances)
 * → schema novo (presentes, fotos, playlist_items, linha_tempo, conquistas, propostas)
 *
 * Uso:
 *   node scripts/migrate-legacy-to-amori.mjs
 *
 * Ambiente: requer SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env
 */
import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(__dirname, '..')

// Carrega .env.local se existir
config({ path: resolve(projectRoot, '.env.local') })
config({ path: resolve(projectRoot, '.env') })

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios no .env')
  process.exit(1)
}

const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

// Plano → validade em meses
const PLANO_MESES = { 1: 3, 2: 6, 3: 12 }

function calcularExpiracao(planoTipo) {
  const meses = PLANO_MESES[planoTipo] ?? 3
  const d = new Date()
  d.setMonth(d.getMonth() + meses)
  return d
}

function gerarLinkHash() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

function gerarCodigoProtecao() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

function mapThemeToUniverso(theme) {
  const map = {
    rose: 'romantico',
    purple: 'luxo',
    sepia: 'vintage',
    dark: 'cosmos',
    garden: 'natureza',
  }
  return map[theme] ?? 'romantico'
}

async function getUniqueLinkHash() {
  let attempts = 0
  while (attempts < 10) {
    const hash = gerarLinkHash()
    const { data } = await db.from('presentes').select('id').eq('link_hash', hash).maybeSingle()
    if (!data) return hash
    attempts++
  }
  throw new Error('Não foi possível gerar link_hash único após 10 tentativas')
}

async function migrate() {
  console.log('🔍 Buscando projetos legados...')
  const { data: projects, error: projectsErr } = await db
    .from('projects')
    .select('*, project_sections(*)')

  if (projectsErr) throw new Error(`Erro ao buscar projetos: ${projectsErr.message}`)
  if (!projects || projects.length === 0) {
    console.log('✅ Nenhum projeto legado encontrado. Nada a migrar.')
    return
  }

  console.log(`📦 ${projects.length} projeto(s) legado(s) encontrado(s). Iniciando migração...\n`)

  let migrated = 0
  let skipped = 0
  let errors = 0

  for (const project of projects) {
    try {
      // 1. Verificar se já foi migrado (idempotência)
      const { data: existing } = await db
        .from('presentes')
        .select('id')
        .eq('id', project.id)
        .maybeSingle()

      if (existing) {
        console.log(`⏭️  Projeto ${project.id} já migrado. Pulando.`)
        skipped++
        continue
      }

      // 2. Gerar link_hash e código
      const linkHash = await getUniqueLinkHash()
      const codigo = gerarCodigoProtecao()
      const planoTipo = 1
      const statusAtivo = project.status === 'published'
      const expiraEm = statusAtivo ? calcularExpiracao(planoTipo).toISOString() : null

      // 3. Inserir presente
      const { data: presente, error: insertErr } = await db
        .from('presentes')
        .insert({
          id: project.id,
          usuario_id: project.owner_id,
          nome_criador: project.sender_name,
          nome_destinatario: project.recipient_name,
          config_universo: { principal: mapThemeToUniverso(project.theme) },
          status_ativo: statusAtivo,
          expira_em: expiraEm,
          link_hash: linkHash,
          codigo_protecao: statusAtivo ? codigo : null,
          plano_tipo: planoTipo,
          marco_zero_data: project.relationship_date,
          metadados_casal: project.relationship_city
            ? { cidade_encontro: project.relationship_city }
            : {},
          modulos_ativos: {},
          layout_galeria: 'cartoes',
        })
        .select()
        .single()

      if (insertErr || !presente) {
        console.error(`❌ Falha ao criar presente para projeto ${project.id}:`, insertErr?.message)
        errors++
        continue
      }

      // 4. Migrar sections para tabelas novas
      const sections = project.project_sections ?? []
      for (const section of sections) {
        switch (section.type) {
          case 'typewriter_letter':
          case 'sealed_letter': {
            const { error: updErr } = await db
              .from('presentes')
              .update({
                carta_texto: section.config?.text ?? null,
                carta_assinatura: project.sender_name,
              })
              .eq('id', presente.id)
            if (updErr) console.warn(`   ⚠️ carta não atualizada: ${updErr.message}`)
            break
          }

          case 'flip_cards': {
            const { error: updErr } = await db
              .from('presentes')
              .update({
                flip_cards_gerados: section.config?.cards ?? [],
              })
              .eq('id', presente.id)
            if (updErr) console.warn(`   ⚠️ flip_cards não atualizado: ${updErr.message}`)
            break
          }

          case 'playlist': {
            const songs = section.config?.songs ?? []
            if (songs.length > 0) {
              const { error: batchErr } = await db.from('playlist_items').insert(
                songs.map((s, i) => ({
                  presente_id: presente.id,
                  config: {
                    tipo: 'spotify_link',
                    url_original: s.url,
                    titulo: s.title,
                    artista: s.artist ?? null,
                  },
                  ordem: i,
                }))
              )
              if (batchErr) console.warn(`   ⚠️ playlist não inserida: ${batchErr.message}`)
            }
            break
          }

          case 'photo_gallery': {
            const photos = section.config?.photos ?? []
            if (photos.length > 0) {
              const { error: batchErr } = await db.from('fotos').insert(
                photos.map((url, i) => ({
                  presente_id: presente.id,
                  url_storage: url,
                  tipo: 'galeria',
                  ordem: i,
                }))
              )
              if (batchErr) console.warn(`   ⚠️ fotos não inseridas: ${batchErr.message}`)
            }
            break
          }

          case 'yes_no_proposal': {
            const { error: propErr } = await db.from('propostas').insert({
              presente_id: presente.id,
              pergunta: section.config?.question ?? 'Quer ser meu(minha) namorado(a)?',
              label_sim: section.config?.yesLabel ?? 'Sim',
              label_nao: section.config?.noLabel ?? 'Não',
              msg_sucesso: null,
              foi_respondida: false,
            })
            if (propErr) console.warn(`   ⚠️ proposta não inserida: ${propErr.message}`)
            break
          }

          case 'timeline': {
            const milestones = section.config?.milestones ?? []
            if (milestones.length > 0) {
              const { error: batchErr } = await db.from('linha_tempo').insert(
                milestones.map((m, i) => ({
                  presente_id: presente.id,
                  data_marco: m.date,
                  titulo_evento: m.title,
                  foto_url: null,
                  icone: m.emoji ?? null,
                  ordem: i,
                }))
              )
              if (batchErr) console.warn(`   ⚠️ linha_tempo não inserida: ${batchErr.message}`)
            }
            break
          }

          case 'achievements': {
            // conquistas no novo schema são fixas + personalizadas
            // project_sections do tipo achievements não tinham lista configurável
            break
          }

          case 'love_quiz':
          case 'harmony_meter':
          case 'relationship_timer':
          case 'couple_wrapped':
          case 'curiosities': {
            console.warn(`   ⚠️ Section type "${section.type}" não tem equivalente no novo schema. Pulando.`)
            break
          }

          default:
            console.warn(`   ⚠️ Section type desconhecido: ${section.type}`)
        }
      }

      // 5. Migrar media jsonb (fotos/songs que não estavam em sections)
      const mediaPhotos = project.media?.photos ?? []
      const mediaSongs = project.media?.songs ?? []

      // Fotos da media (se não foram inseridas via photo_gallery section)
      if (mediaPhotos.length > 0 && !sections.some((s) => s.type === 'photo_gallery')) {
        const { error: batchErr } = await db.from('fotos').insert(
          mediaPhotos.map((url, i) => ({
            presente_id: presente.id,
            url_storage: url,
            tipo: 'galeria',
            ordem: i,
          }))
        )
        if (batchErr) console.warn(`   ⚠️ media photos não inseridas: ${batchErr.message}`)
      }

      // Músicas da media (se não foram inseridas via playlist section)
      if (mediaSongs.length > 0 && !sections.some((s) => s.type === 'playlist')) {
        const { error: batchErr } = await db.from('playlist_items').insert(
          mediaSongs.map((s, i) => ({
            presente_id: presente.id,
            config: {
              tipo: 'spotify_link',
              url_original: s.url,
              titulo: s.title,
              artista: s.artist ?? null,
            },
            ordem: i,
          }))
        )
        if (batchErr) console.warn(`   ⚠️ media songs não inseridas: ${batchErr.message}`)
      }

      // 6. Migrar acceptances
      const { data: acceptance } = await db
        .from('project_acceptances')
        .select('*')
        .eq('project_id', project.id)
        .maybeSingle()

      if (acceptance) {
        // Verifica se já existe proposta para esse presente
        const { data: existingProposta } = await db
          .from('propostas')
          .select('id')
          .eq('presente_id', presente.id)
          .maybeSingle()

        if (existingProposta) {
          // Atualiza proposta existente
          const { error: updErr } = await db
            .from('propostas')
            .update({
              resposta: acceptance.answer === 'yes' ? 'sim' : 'nao',
              foi_respondida: true,
              respondida_em: acceptance.answered_at,
            })
            .eq('id', existingProposta.id)
          if (updErr) console.warn(`   ⚠️ proposta não atualizada: ${updErr.message}`)
        } else {
          // Cria proposta genérica
          const { error: insErr } = await db.from('propostas').insert({
            presente_id: presente.id,
            pergunta: 'Quer ser meu(minha) namorado(a)?',
            label_sim: 'Sim',
            label_nao: 'Não',
            resposta: acceptance.answer === 'yes' ? 'sim' : 'nao',
            foi_respondida: true,
            respondida_em: acceptance.answered_at,
          })
          if (insErr) console.warn(`   ⚠️ proposta genérica não inserida: ${insErr.message}`)
        }
      }

      // 7. loved_songs e quiz_responses → logar e pular (decisão de produto: descartar)
      const { data: lovedCount } = await db
        .from('loved_songs')
        .select('*', { count: 'exact', head: true })
        .eq('project_id', project.id)
      const { data: quizCount } = await db
        .from('quiz_responses')
        .select('*', { count: 'exact', head: true })
        .eq('project_id', project.id)

      if ((lovedCount ?? 0) > 0) {
        console.warn(`   ⚠️ ${lovedCount} loved_songs não migradas (funcionalidade descartada).`)
      }
      if ((quizCount ?? 0) > 0) {
        console.warn(`   ⚠️ ${quizCount} quiz_responses não migradas (funcionalidade descartada).`)
      }

      console.log(`✅ Projeto ${project.id} → Presente ${presente.link_hash} (slug: ${project.slug})`)
      migrated++
    } catch (err) {
      console.error(`❌ Erro migrando projeto ${project.id}:`, err.message)
      errors++
    }
  }

  console.log(`\n🏁 Resumo da migração:`)
  console.log(`   Migrados:  ${migrated}`)
  console.log(`   Pulados:   ${skipped} (já existiam)`)
  console.log(`   Erros:     ${errors}`)
  console.log(`   Total:     ${projects.length}`)
}

migrate().catch((err) => {
  console.error('\n💥 Falha fatal na migração:', err.message)
  process.exit(1)
})
