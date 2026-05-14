import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <div className="flex flex-col items-center gap-6 max-w-lg">
        <div className="text-7xl animate-pulse">💌</div>

        <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
          Crie uma página de amor
          <br />
          <span className="text-pink-400">inesquecível</span>
        </h1>

        <p className="text-white/70 text-lg">
          Personalize uma experiência única com fotos, músicas, mensagens e mini-games.
          Gere um link e envie pelo WhatsApp. 💕
        </p>

        <Link
          href="/create"
          className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-4 rounded-full text-lg font-bold transition shadow-lg shadow-pink-500/30"
        >
          ✨ Criar minha página
        </Link>

        <p className="text-white/40 text-sm">
          Gratuito para começar · Pronto em 2 minutos
        </p>
      </div>
    </main>
  )
}
