export default function Loading() {
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center gap-4"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="text-6xl animate-heartbeat" aria-hidden>💌</div>
      <p className="text-pink-300 text-sm uppercase tracking-widest">Carregando…</p>
    </main>
  )
}
