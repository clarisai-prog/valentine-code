export default function Loading() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="text-6xl animate-heartbeat">💌</div>
      <p className="text-pink-300 text-sm uppercase tracking-widest animate-pulse">
        Carregando...
      </p>
    </main>
  )
}
