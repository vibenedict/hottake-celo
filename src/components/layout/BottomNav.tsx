'use client'

import { Flame, TrendingUp, Trophy, User, type LucideProps } from 'lucide-react'
import { ForwardRefExoticComponent, RefAttributes } from 'react'
import { AppScreen } from '@/types'

interface BottomNavProps {
  active: AppScreen
  onChange: (screen: AppScreen) => void
}

type LucideIcon = ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>>

const NAV_ITEMS: { screen: AppScreen; label: string; Icon: LucideIcon }[] = [
  { screen: 'home',        label: 'Today',   Icon: Flame      },
  { screen: 'results',     label: 'Results', Icon: TrendingUp },
  { screen: 'leaderboard', label: 'Winners', Icon: Trophy     },
  { screen: 'profile',     label: 'Profile', Icon: User       },
]

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="ht-bottom-nav" role="navigation" aria-label="Main navigation">
      {NAV_ITEMS.map(({ screen, label, Icon }) => {
        const isActive = active === screen
        return (
          <button
            key={screen}
            className={`ht-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => onChange(screen)}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
            <span>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
