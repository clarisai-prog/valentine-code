'use client'

import { SearchX } from 'lucide-react'

interface Props {
  hasFilters?: boolean
}

export default function UserEmptyState({ hasFilters = false }: Props) {
  return (
    <div className="glass rounded-xl p-8 text-center">
      <div className="w-16 h-16 rounded-full bg-[var(--glass-bg-mid)] flex items-center justify-center mx-auto mb-4">
        <SearchX size={28} className="text-[var(--ori-rose-primary)]" />
      </div>
      <h3 className="text-[var(--color-text)] font-semibold mb-1">Nenhum usuário encontrado</h3>
      <p className="text-[var(--color-text-muted)] text-sm max-w-md mx-auto">
        {hasFilters
          ? 'Tente ajustar os filtros de busca ou limpar os critérios selecionados.'
          : 'Não há usuários cadastrados no sistema ainda.'}
      </p>
    </div>
  )
}
