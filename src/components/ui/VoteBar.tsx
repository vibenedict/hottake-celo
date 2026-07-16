'use client'

import { useEffect, useState } from 'react'

interface VoteBarProps {
  yesPercent: number
  noPercent: number
  yesLabel?: string
  noLabel?: string
  animate?: boolean
}

export function VoteBar({
  yesPercent,
  noPercent,
  yesLabel = 'YES',
  noLabel = 'NO',
  animate = true,
}: VoteBarProps) {
  const [displayed, setDisplayed] = useState({ yes: 50, no: 50 })

  useEffect(() => {
    const t = setTimeout(
      () => setDisplayed({ yes: yesPercent, no: noPercent }),
      animate ? 120 : 0
    )
    return () => clearTimeout(t)
  }, [yesPercent, noPercent, animate])

  return (
    <div className="w-full space-y-2.5">
      {/* Labels */}
      <div className="flex justify-between items-center">
        <span className="ht-mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ht-green)' }}>
          {yesLabel}
        </span>
        <span className="ht-mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ht-red)' }}>
          {noLabel}
        </span>
      </div>

      {/* Track */}
      <div
        className="flex rounded-full overflow-hidden"
        style={{ height: 6, background: 'var(--ht-border-strong)', gap: 2 }}
      >
        <div
          className="rounded-l-full transition-all duration-700 ease-out"
          style={{ width: `${displayed.yes}%`, background: 'var(--ht-green)' }}
        />
        <div
          className="rounded-r-full transition-all duration-700 ease-out"
          style={{ width: `${displayed.no}%`, background: 'var(--ht-red)' }}
        />
      </div>

      {/* Percentages */}
      <div className="flex justify-between items-center">
        <span
          className="ht-mono font-bold"
          style={{ fontSize: 15, color: 'var(--ht-green)' }}
        >
          {displayed.yes}%
        </span>
        <span
          className="ht-mono font-bold"
          style={{ fontSize: 15, color: 'var(--ht-red)' }}
        >
          {displayed.no}%
        </span>
      </div>
    </div>
  )
}
