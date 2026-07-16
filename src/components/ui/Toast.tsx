'use client'

import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, Info } from 'lucide-react'

interface ToastProps {
  message: string
  type?: 'success' | 'error' | 'info'
  onDismiss?: () => void
  duration?: number
}

export function Toast({ message, type = 'info', onDismiss, duration = 3500 }: ToastProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false)
      setTimeout(() => onDismiss?.(), 300)
    }, duration)
    return () => clearTimeout(t)
  }, [duration, onDismiss])

  const cfg = {
    success: { Icon: CheckCircle, color: 'var(--ht-green)', border: 'rgba(53,208,127,0.3)' },
    error:   { Icon: XCircle,     color: 'var(--ht-red)',   border: 'rgba(232,70,95,0.3)'  },
    info:    { Icon: Info,        color: 'var(--ht-coral)', border: 'rgba(232,92,52,0.3)'  },
  }[type]

  return (
    <div
      className="fixed top-16 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[448px]
                 z-[100] rounded-ht-md px-4 py-3 flex items-center gap-3 transition-all duration-300"
      style={{
        background: 'var(--ht-surface)',
        border: `1px solid ${cfg.border}`,
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(-8px)',
      }}
    >
      <cfg.Icon size={16} strokeWidth={2.5} style={{ color: cfg.color, flexShrink: 0 }} />
      <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--ht-text1)' }}>
        {message}
      </p>
    </div>
  )
}
