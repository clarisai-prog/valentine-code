import Link from 'next/link'

export default function EmptyDashboard() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-6 gap-6">
      <div className="text-7xl animate-heartbeat">💌</div>
      <h2 className="text-2xl font-bold text-white">Nenhuma experiência ainda</h2>
      <p className="text-white/50 max-w-xs">
        Você ainda não criou nenhuma página. Crie a sua primeira e ela aparecerá aqui automáticamente.
      </p>
      <Link
        href="/create"
        className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-full font-semibold transition shadow-lg shadow-pink-500/30"
      >
        ✨ Criar minha primeira página
      </Link>
    </div>
  )
}
