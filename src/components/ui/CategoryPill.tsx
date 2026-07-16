import {
  Heart, Dumbbell, Star, DollarSign, Utensils,
  Cpu, Music2, Sparkles, Flame, type LucideProps,
} from 'lucide-react'
import { ForwardRefExoticComponent, RefAttributes } from 'react'
import { CATEGORY_CONFIG } from '@/lib/questions'
import { Category } from '@/types'

type LucideIcon = ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>>

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  relationships: Heart,
  sports:        Dumbbell,
  popculture:    Star,
  money:         DollarSign,
  food:          Utensils,
  tech:          Cpu,
  hiphop:        Music2,
  lifestyle:     Sparkles,
}

interface CategoryPillProps {
  category: Category
  size?: 'sm' | 'md'
}

export function CategoryPill({ category, size = 'sm' }: CategoryPillProps) {
  const cfg = CATEGORY_CONFIG[category] ?? { label: category, color: 'rgba(232,234,230,.55)', bg: '#101214' }
  const Icon = CATEGORY_ICONS[category] ?? Flame

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full font-semibold"
      style={{
        padding: size === 'md' ? '5px 12px' : '3px 9px',
        fontSize: size === 'md' ? 13 : 11,
        color: cfg.color,
        background: `${cfg.color}18`,
        border: `1px solid ${cfg.color}30`,
      }}
    >
      <Icon size={size === 'md' ? 12 : 10} strokeWidth={2.2} />
      {cfg.label}
    </span>
  )
}
