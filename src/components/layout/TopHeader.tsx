'use client'

import { Bell } from 'lucide-react'
import { CountdownTimer } from '@/components/ui/CountdownTimer'
import { Avatar } from '@/components/ui/Avatar'
import { useMiniPay } from '@/hooks/useMiniPay'

interface TopHeaderProps {
  demoMode?: boolean
}

export function TopHeader({ demoMode }: TopHeaderProps) {
  const { address, isConnected, balance, balanceSymbol } = useMiniPay()

  return (
    <header className="ht-header">
      {/* Wordmark */}
      <div className="flex items-center gap-2">
        <span className="ht-display" style={{ fontSize: 15, letterSpacing: '.05em', color: 'var(--ht-text1)' }}>
          HOTTAKE
        </span>
        {demoMode && (
          <span
            className="ht-mono font-semibold"
            style={{
              fontSize: 9,
              color: 'var(--ht-coral)',
              border: '1px solid rgba(232,92,52,.4)',
              padding: '2px 5px',
              borderRadius: 3,
              letterSpacing: '.05em',
            }}
          >
            DEMO
          </span>
        )}
      </div>

      {/* Countdown */}
      <CountdownTimer compact />

      {/* Right */}
      <div className="flex items-center gap-2.5">
        <span className="ht-mono font-semibold" style={{ fontSize: 12, color: 'var(--ht-green)' }}>
          {balance} {balanceSymbol}
        </span>
        <button
          className="relative w-7 h-7 rounded-full flex items-center justify-center active:scale-90 transition-transform"
          style={{ background: 'var(--ht-surface)', border: '1px solid var(--ht-border)' }}
          aria-label="Notifications"
        >
          <Bell size={14} strokeWidth={2} style={{ color: 'var(--ht-text2)' }} />
          <span
            className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
            style={{ background: 'var(--ht-coral)' }}
          />
        </button>
        {isConnected && <Avatar address={address} size={26} />}
      </div>
    </header>
  )
}
