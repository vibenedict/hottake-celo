import { CheckCircle2, XCircle } from 'lucide-react'

interface TickerItem {
  label: string
  outcome: 'yes' | 'no'
}

interface TickerMarqueeProps {
  items: TickerItem[]
}

export function TickerMarquee({ items }: TickerMarqueeProps) {
  const loop = [...items, ...items]

  return (
    <div
      className="w-full overflow-hidden flex-shrink-0"
      style={{ height: 24, background: 'var(--ht-surface-tick)', borderBottom: '1px solid var(--ht-border)' }}
    >
      <div className="ht-marquee-track" style={{ paddingTop: 5 }}>
        {loop.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-1" style={{ padding: '0 18px' }}>
            {item.label}
            {item.outcome === 'yes'
              ? <CheckCircle2 size={11} style={{ color: 'var(--ht-green)' }} />
              : <XCircle size={11} style={{ color: 'var(--ht-red)' }} />}
          </span>
        ))}
      </div>
    </div>
  )
}
