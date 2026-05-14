import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/mongodb'
import { Project } from '@/lib/schema'
import { Metadata } from 'next'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  try {
    await connectDB()
    const project = await Project.findOne({ slug }).lean() as any
    if (!project) return { title: 'Valentine' }
    return {
      title: `${project.senderName} → ${project.recipientName} 💌`,
      description: `Uma mensagem especial de ${project.senderName} para ${project.recipientName}`,
    }
  } catch {
    return { title: 'Valentine' }
  }
}

export default async function ExperiencePage({ params }: Props) {
  const { slug } = await params
  await connectDB()
  const project = await Project.findOne({ slug }).lean() as any
  if (!project) notFound()

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center"
      data-theme={project.theme}
      data-slug={slug}
    >
      {/* Hero */}
      <section className="text-center py-16 px-6">
        <p className="text-sm uppercase tracking-widest text-pink-400 mb-2">
          Uma mensagem especial para
        </p>
        <h1 className="text-5xl font-bold text-white">
          {project.recipientName} 💌
        </h1>
        <p className="mt-4 text-pink-200 text-lg">
          de <span className="font-semibold">{project.senderName}</span>
        </p>
      </section>

      {/* Seções ordenadas */}
      <div className="w-full max-w-2xl flex flex-col gap-12 pb-24 px-4">
        {project.sections
          .sort((a: any, b: any) => a.order - b.order)
          .map((section: any, i: number) => (
            <div key={i} data-section={section.type}>
              {/* Sprint 1: renderizar componente por section.type */}
              <pre className="text-xs text-pink-300 opacity-40">
                {JSON.stringify(section, null, 2)}
              </pre>
            </div>
          ))}
      </div>
    </main>
  )
}
