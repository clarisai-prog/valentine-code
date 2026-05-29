'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'

interface AdminSearchProps {
  paramName?: string
  placeholder?: string
  className?: string
}

export function AdminSearch({
  paramName = 'q',
  placeholder = 'Buscar...',
  className,
}: AdminSearchProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [value, setValue] = useState(searchParams.get(paramName) ?? '')

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (value.trim()) {
        params.set(paramName, value.trim())
      } else {
        params.delete(paramName)
      }
      // Reset to page 1 on search change
      params.delete('page')
      router.push(`${pathname}?${params.toString()}`, { scroll: false })
    }, 300)

    return () => clearTimeout(timeout)
  }, [value, paramName, pathname, router, searchParams])

  return (
    <div className={`relative ${className ?? ''}`}>
      <Search
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-full max-w-sm bg-[var(--color-surface)] border border-[var(--ori-border)] rounded-lg pl-9 pr-4 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--ori-rose-primary)] focus:ring-1 focus:ring-[var(--ori-rose-primary)]/20 transition-all"
      />
    </div>
  )
}
