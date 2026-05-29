'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, AlertCircle, X } from 'lucide-react'

type ToastType = 'success' | 'error' | 'info'

interface Toast {
  id: string
  message: string
  type: ToastType
}

let toastId = 0
const listeners = new Set<(toasts: Toast[]) => void>()
let toasts: Toast[] = []

function notify() {
  listeners.forEach((cb) => cb([...toasts]))
}

export function toast(message: string, type: ToastType = 'success') {
  const id = `${++toastId}`
  toasts = [...toasts, { id, message, type }]
  notify()
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id)
    notify()
  }, 4000)
}

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  info: AlertCircle,
}

const colorMap = {
  success: 'bg-[rgba(105,234,203,0.15)] text-[#2A8B7A] border-[rgba(105,234,203,0.30)]',
  error: 'bg-[rgba(201,74,74,0.15)] text-[#C94A4A] border-[rgba(201,74,74,0.30)]',
  info: 'bg-[rgba(122,107,168,0.15)] text-[#7A6BA8] border-[rgba(122,107,168,0.30)]',
}

export function AdminToastContainer() {
  const [active, setActive] = useState<Toast[]>([])

  useEffect(() => {
    const cb = (t: Toast[]) => setActive(t)
    listeners.add(cb)
    return () => { listeners.delete(cb) }
  }, [])

  return (
    <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2">
      <AnimatePresence>
        {active.map((t) => {
          const Icon = iconMap[t.type]
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium shadow-lg ${colorMap[t.type]}`}
            >
              <Icon size={16} />
              <span>{t.message}</span>
              <button
                onClick={() => {
                  toasts = toasts.filter((x) => x.id !== t.id)
                  notify()
                }}
                className="ml-1 p-0.5 rounded hover:bg-black/5"
              >
                <X size={12} />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
