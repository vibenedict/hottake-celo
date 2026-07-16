'use client'

import { Clock, Flame } from 'lucide-react'
import { useCountdown } from '@/hooks/useCountdown'

interface CountdownTimerProps {
  compact?: boolean
}

export function CountdownTimer({ compact = false }: CountdownTimerProps) {
  const { formatted, isEnding, isUrgent } = useCountdown()

  if (compact) {
    return (
      <span
        className="ht-countdown"
        style={
          isUrgent
            ? { color: 'var(--ht-red)', borderColor: 'rgba(232,70,95,0.25)' }
            : isEnding
            ? { color: 'var(--ht-coral)', borderColor: 'rgba(232,92,52,0.25)' }
            : {}
        }
      >
        {isUrgent
          ? <Flame size={12} strokeWidth={2.5} />
          : <Clock size={12} strokeWidth={2} />
        }
        {formatted}
      </span>
    )
  }

  return (
    <div className="flex flex-col items-center gap-0.5">
      <p className="ht-mono" style={{ fontSize: 10.5, color: 'var(--ht-text3)', fontWeight: 600, letterSpacing: '.05em' }}>
        UNTIL SETTLEMENT · 00:00 UTC
      </p>
      <span
        className="font-semibold tabular-nums ht-mono"
        style={{
          fontSize: 32,
          letterSpacing: '.02em',
          color: isUrgent ? 'var(--ht-red)' : isEnding ? 'var(--ht-coral)' : 'var(--ht-text1)',
        }}
      >
        {formatted}
      </span>
    </div>
  )
}
