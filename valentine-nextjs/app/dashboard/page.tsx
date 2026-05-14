'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useProjects } from '@/hooks/useProjects'
import ProjectCard from '@/components/dashboard/ProjectCard'
import EmptyDashboard from '@/components/dashboard/EmptyDashboard'
import StatCard from '@/components/dashboard/StatCard'

export default function DashboardPage() {
  const router = useRouter()
  const { slugs, projects, loading, addSlug, removeSlug, refresh } = useProjects()
  const [importSlug, setImportSlug] = useState('')

  // Auto-refresh a cada 30s
  useEffect(() => {
    const interval = setInterval(refresh, 30_000)
    return () => clearInterval(interval)
  }, [refresh])

  // Stat totais
  const allProjects = Object.values(projects)
  const totalOpened     = allProjects.filter((p) => p.analytics?.openedAt).length
  const totalAccepted   = allProjects.filter((p) => p.accepted).length
  const totalSongs      = allProjects.reduce((acc, p) => acc + p.lovedSongsCount, 0)
  const avgTime         = allProjects
    .filter((p) => p.analytics?.timeSpentSeconds)
    .reduce((acc, p, _, arr) => acc + (p.analytics?.timeSpentSeconds ?? 0) / arr.length, 0)

  function handleImport(e: React.FormEvent) {
    e.preventDefault()
    const slug = importSlug.trim().replace(/.*\/p\//, '')
    if (slug) { addSlug(slug); setImportSlug('') }
  }

  return (
    <main className="min-h-screen pb-32 px-4 pt-12 max-w-2xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">📊 Dashboard</h1>
          <p className="text-white/40 text-sm mt-1">{slugs.length} experiência{slugs.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={refresh}
            disabled={loading}
            className="text-sm border border-white/20 text-white/50 hover:text-white px-3 py-2 rounded-xl transition"
          >
            {loading ? '⏳' : '🔄'}
          </button>
          <button
            onClick={() => router.push('/create')}
            className="text-sm bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-xl transition"
          >
            + Nova
          </button>
        </div>
      </div>

      {/* Stats globais */}
      {slugs.length > 0 && (
        <div className="grid grid-cols-2 gap-3 mb-8">
          <StatCard emoji="👀" label="Visualizaram" value={totalOpened} sub={`de ${slugs.length}`} />
          <StatCard emoji="❤️" label="Aceitaram" value={totalAccepted} highlight={totalAccepted > 0} />
          <StatCard emoji="🎵" label="Músicas amadas" value={totalSongs} />
          <StatCard
            emoji="⏱"
            label="Tempo médio"
            value={avgTime > 0 ? `${Math.round(avgTime)}s` : '--'}
          />
        </div>
      )}

      {/* Importar slug existente */}
      <form onSubmit={handleImport} className="flex gap-2 mb-8">
        <input
          className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-400 transition"
          placeholder="Adicionar slug ou URL de experiência existente..."
          value={importSlug}
          onChange={(e) => setImportSlug(e.target.value)}
        />
        <button
          type="submit"
          disabled={!importSlug.trim()}
          className="bg-white/10 hover:bg-pink-500/30 disabled:opacity-40 text-white px-4 py-2 rounded-xl text-sm transition"
        >
          Adicionar
        </button>
      </form>

      {/* Lista de projetos */}
      {slugs.length === 0 ? (
        <EmptyDashboard />
      ) : (
        <div className="flex flex-col gap-5">
          {slugs.map((slug) => (
            <ProjectCard
              key={slug}
              data={projects[slug] ?? { slug, project: null, analytics: null, accepted: false, lovedSongsCount: 0, quizResponsesCount: 0 }}
              onRemove={removeSlug}
            />
          ))}
        </div>
      )}
    </main>
  )
}
