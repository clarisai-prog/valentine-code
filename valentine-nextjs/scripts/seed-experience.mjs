/**
 * Seed: Cria uma experiência completa de demonstração para adm.claris@gmail.com
 * Uso: node scripts/seed-experience.mjs
 */
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://dibjfokbnhocuiampwug.supabase.co'
const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpYmpmb2tibmhvY3VpYW1wd3VnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODgwNDk0MSwiZXhwIjoyMDk0MzgwOTQxfQ.val6E1WStcSapyWFXY52pLgOYxxkdTnHNuCjNprLbA8'

const EMAIL = 'adm.claris@gmail.com'
const SENDER_NAME = 'Claris'
const RECIPIENT_NAME = 'Amor'
const THEME = 'rose'

const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

async function getOrCreateUser() {
  // 1. Buscar em profiles
  const { data: profile, error: profileErr } = await db
    .from('profiles')
    .select('id, email')
    .eq('email', EMAIL)
    .maybeSingle()

  if (profileErr) throw new Error(`Erro ao buscar profile: ${profileErr.message}`)
  if (profile) {
    console.log(`Usuário encontrado: ${profile.id}`)
    return profile.id
  }

  // 2. Criar via auth.admin
  const { data: authUser, error: authErr } = await db.auth.admin.createUser({
    email: EMAIL,
    password: 'Demo@1234!',
    email_confirm: true,
  })

  if (authErr) throw new Error(`Erro ao criar usuário auth: ${authErr.message}`)
  const userId = authUser.user.id
  console.log(`Usuário auth criado: ${userId}`)

  // 3. Inserir em profiles
  const { error: insertProfileErr } = await db.from('profiles').insert({
    id: userId,
    email: EMAIL,
    full_name: 'Claris Admin',
    metadata: { role: 'admin' },
  })

  if (insertProfileErr) throw new Error(`Erro ao inserir profile: ${insertProfileErr.message}`)
  console.log('Profile inserido com sucesso.')

  // 4. Tornar admin (005_admin.sql)
  const { error: roleErr } = await db.from('profiles').update({ role: 'admin' }).eq('id', userId)
  if (roleErr) console.warn(`Não foi possível setar role=admin: ${roleErr.message}`)
  else console.log('Role admin atribuída.')

  return userId
}

async function createProject(ownerId) {
  const slug = `demo-claris-${Date.now()}`

  const media = {
    photos: [
      'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=800&q=80',
      'https://images.unsplash.com/photo-1529333166437-7750a6dd5a1f?w=800&q=80',
      'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&q=80',
    ],
    songs: [
      { title: 'Perfect', artist: 'Ed Sheeran', url: 'https://open.spotify.com/track/0tgVpDi06FyKcAefGn6wKn' },
      { title: 'All of Me', artist: 'John Legend', url: 'https://open.spotify.com/track/3U4isOI7iK1Ciz7R3nl1fF' },
      { title: 'A Thousand Years', artist: 'Christina Perri', url: 'https://open.spotify.com/track/6lanss13VQIgMZdYK9m1WV' },
    ],
  }

  const { data: project, error } = await db
    .from('projects')
    .insert({
      owner_id: ownerId,
      slug,
      sender_name: SENDER_NAME,
      recipient_name: RECIPIENT_NAME,
      theme: THEME,
      status: 'published',
      media,
      relationship_date: '2020-02-14',
      relationship_city: 'São Paulo',
    })
    .select('*')
    .single()

  if (error) throw new Error(`Erro ao criar projeto: ${error.message}`)
  console.log(`Projeto criado: ${project.slug} (id=${project.id})`)
  return project
}

async function createSections(projectId) {
  const sections = [
    {
      project_id: projectId,
      type: 'typewriter_letter',
      order: 0,
      config: {
        text: 'Meu amor,\n\nDesde o primeiro dia em que nos vimos, soube que minha vida mudaria para sempre. Cada momento ao seu lado é um presente que agradeço todos os dias. Você é minha inspiração, minha paz e meu maior amor.\n\nCom todo o meu coração,\nClaris',
      },
    },
    {
      project_id: projectId,
      type: 'sealed_letter',
      order: 1,
      config: {
        text: 'Para abrir quando estiver com saudade...\n\nQueria que você soubesse que, mesmo quando estamos longe, meu coração está sempre ao seu lado. Cada batida é um lembrete de quanto te amo e de como você torna minha vida melhor.\n\nVocê é minha pessoa favorita no mundo inteiro.',
      },
    },
    {
      project_id: projectId,
      type: 'photo_gallery',
      order: 2,
      config: {
        photos: [
          'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=800&q=80',
          'https://images.unsplash.com/photo-1529333166437-7750a6dd5a1f?w=800&q=80',
          'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&q=80',
          'https://images.unsplash.com/photo-1494774157365-3c5c5e7c2e3e?w=800&q=80',
          'https://images.unsplash.com/photo-1504196606672-aef48c1b5160?w=800&q=80',
        ],
      },
    },
    {
      project_id: projectId,
      type: 'playlist',
      order: 3,
      config: {
        songs: [
          { title: 'Perfect', artist: 'Ed Sheeran', url: 'https://open.spotify.com/track/0tgVpDi06FyKcAefGn6wKn' },
          { title: 'All of Me', artist: 'John Legend', url: 'https://open.spotify.com/track/3U4isOI7iK1Ciz7R3nl1fF' },
          { title: 'A Thousand Years', artist: 'Christina Perri', url: 'https://open.spotify.com/track/6lanss13VQIgMZdYK9m1WV' },
          { title: 'Thinking Out Loud', artist: 'Ed Sheeran', url: 'https://open.spotify.com/track/34gCuhDGsG4bRPIf9bb02f' },
          { title: 'Just the Way You Are', artist: 'Bruno Mars', url: 'https://open.spotify.com/track/7BqBn9nzAq8spoP1JrDqUj' },
        ],
      },
    },
    {
      project_id: projectId,
      type: 'love_quiz',
      order: 4,
      config: {
        questions: [
          {
            id: 'q1',
            question: 'Qual foi nosso primeiro filme juntos?',
            options: [
              { emoji: '🎬', label: 'A Bela e a Fera' },
              { emoji: '🍿', label: 'Titanic' },
              { emoji: '🎞️', label: 'Up - Altas Aventuras' },
              { emoji: '🎥', label: 'La La Land' },
            ],
          },
          {
            id: 'q2',
            question: 'Onde foi nosso primeiro encontro?',
            options: [
              { emoji: '☕', label: 'Cafeteria do centro' },
              { emoji: '🏖️', label: 'Praia ao pôr do sol' },
              { emoji: '🎡', label: 'Parque de diversões' },
              { emoji: '🍝', label: 'Restaurante italiano' },
            ],
          },
          {
            id: 'q3',
            question: 'Qual música define nosso amor?',
            options: [
              { emoji: '🎵', label: 'Perfect' },
              { emoji: '💕', label: 'All of Me' },
              { emoji: '✨', label: 'A Thousand Years' },
              { emoji: '🔥', label: 'Shallow' },
            ],
          },
        ],
      },
    },
    {
      project_id: projectId,
      type: 'harmony_meter',
      order: 5,
      config: { percent: 97 },
    },
    {
      project_id: projectId,
      type: 'yes_no_proposal',
      order: 6,
      config: {
        question: 'Quer namorar comigo?',
        subtitle: 'Oficialmente, para sempre.',
        yesLabel: 'Sim, quero!',
        noLabel: 'Preciso pensar...',
      },
    },
    {
      project_id: projectId,
      type: 'timeline',
      order: 7,
      config: {
        title: 'Nossa História',
        milestones: [
          { id: 'm1', date: '2020-02-14', title: 'Primeiro encontro', description: 'Nos conhecemos numa tarde de São Paulo.', emoji: '💘' },
          { id: 'm2', date: '2020-06-20', title: 'Primeira viagem juntos', description: 'Fomos para o litoral e vimos o pôr do sol.', emoji: '🌅' },
          { id: 'm3', date: '2021-01-01', title: 'Primeiro ano novo', description: 'Fizemos planos para o futuro.', emoji: '🎆' },
          { id: 'm4', date: '2022-02-14', title: '2 anos juntos', description: 'Celebração especial com jantar romântico.', emoji: '🍾' },
        ],
      },
    },
    {
      project_id: projectId,
      type: 'flip_cards',
      order: 8,
      config: {
        cards: [
          { message: 'Seu sorriso é a primeira coisa que procuro todas as manhãs.', photoUrl: 'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=400&q=80' },
          { message: 'Eu amo como você me faz rir mesmo nos dias difíceis.', photoUrl: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a1f?w=400&q=80' },
          { message: 'Você é meu porto seguro e minha maior aventura.', photoUrl: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&q=80' },
          { message: 'Cada dia contigo é um presente que eu nunca desperdiço.', photoUrl: 'https://images.unsplash.com/photo-1494774157365-3c5c5e7c2e3e?w=400&q=80' },
          { message: 'Te amo mais do que ontem e menos do que amanhã.', photoUrl: 'https://images.unsplash.com/photo-1504196606672-aef48c1b5160?w=400&q=80' },
        ],
      },
    },
    {
      project_id: projectId,
      type: 'relationship_timer',
      order: 9,
      config: { title: 'Juntos há' },
    },
  ]

  const { error } = await db.from('project_sections').insert(sections)
  if (error) throw new Error(`Erro ao criar seções: ${error.message}`)
  console.log(`${sections.length} seções criadas.`)
}

async function createInteractionData(projectId) {
  // Aceitação (sim)
  const { error: accErr } = await db.from('project_acceptances').insert({
    project_id: projectId,
    answer: 'yes',
    message: 'Eu sempre soube que era você. Sim, mil vezes sim! 💕',
  })
  if (accErr) console.warn(`Aceitação não inserida: ${accErr.message}`)
  else console.log('Aceitação criada: YES')

  // Loved songs
  const loved = [
    { project_id: projectId, song_index: 0, song_title: 'Perfect' },
    { project_id: projectId, song_index: 2, song_title: 'A Thousand Years' },
    { project_id: projectId, song_index: 4, song_title: 'Just the Way You Are' },
  ]
  const { error: lovedErr } = await db.from('loved_songs').insert(loved)
  if (lovedErr) console.warn(`Loved songs não inseridas: ${lovedErr.message}`)
  else console.log(`${loved.length} músicas amadas criadas.`)

  // Quiz responses
  const quiz = [
    { project_id: projectId, question_id: 'q1', emoji: '🍿', label: 'Titanic' },
    { project_id: projectId, question_id: 'q2', emoji: '☕', label: 'Cafeteria do centro' },
    { project_id: projectId, question_id: 'q3', emoji: '💕', label: 'All of Me' },
  ]
  const { error: quizErr } = await db.from('quiz_responses').insert(quiz)
  if (quizErr) console.warn(`Quiz responses não inseridas: ${quizErr.message}`)
  else console.log(`${quiz.length} respostas de quiz criadas.`)
}

async function main() {
  try {
    console.log('Iniciando seed de experiência de demonstração...\n')

    const userId = await getOrCreateUser()
    const project = await createProject(userId)
    await createSections(project.id)
    await createInteractionData(project.id)

    console.log('\n✅ Experiência completa criada com sucesso!')
    console.log(`   Slug: ${project.slug}`)
    console.log(`   URL:  /p/${project.slug}`)
    console.log(`   Dashboard: /dashboard`)
  } catch (err) {
    console.error('\n❌ Falha no seed:', err.message)
    process.exit(1)
  }
}

main()
