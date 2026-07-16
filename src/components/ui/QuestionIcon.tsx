import {
  Heart, Dumbbell, Star, DollarSign, Utensils,
  Cpu, Music2, Sparkles, Flame, type LucideProps,
} from 'lucide-react'
import { ForwardRefExoticComponent, RefAttributes } from 'react'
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

export function QuestionIcon({ category, size = 24 }: { category: Category; size?: number }) {
  const Icon = CATEGORY_ICONS[category] ?? Flame
  return <Icon size={size} strokeWidth={1.8} style={{ color: 'var(--ht-coral)', opacity: 0.9 }} />
}
