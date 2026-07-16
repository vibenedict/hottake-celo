import { Trophy, Users } from 'lucide-react'

interface PoolBadgeProps {
  amount: number
  voterCount?: number
}

export function PoolBadge({ amount, voterCount }: PoolBadgeProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="ht-pool-badge">
        <Trophy size={12} strokeWidth={2.5} />
        ${amount.toFixed(2)} cUSD
      </span>
      {voterCount !== undefined && (
        <span
          className="flex items-center gap-1 ht-mono"
          style={{ fontSize: 12, color: 'var(--ht-text3)', fontWeight: 500 }}
        >
          <Users size={11} strokeWidth={2} />
          {voterCount.toLocaleString()}
        </span>
      )}
    </div>
  )
}
