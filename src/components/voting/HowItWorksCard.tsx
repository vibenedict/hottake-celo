'use client'

import { motion } from 'framer-motion'
import { Vote, Target, Trophy } from 'lucide-react'

const STEPS = [
  {
    Icon: Vote,
    color: 'var(--ht-coral)',
    bg: 'var(--ht-coral-dim)',
    title: 'Vote',
    desc: 'Pick YES or NO on today\'s question',
  },
  {
    Icon: Target,
    color: 'var(--ht-text2)',
    bg: 'var(--ht-border-strong)',
    title: 'Predict',
    desc: 'Guess the final % of YES votes',
  },
  {
    Icon: Trophy,
    color: 'var(--ht-green)',
    bg: 'var(--ht-green-dim)',
    title: 'Win',
    desc: 'Closest predictions share the pool at midnight',
  },
]

export function HowItWorksCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.3 }}
      className="mx-4 mt-3"
    >
      <div className="ht-card p-4">
        <p
          className="font-semibold mb-4 ht-mono"
          style={{ fontSize: 10.5, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--ht-text3)' }}
        >
          How it works
        </p>
        <div className="flex items-start gap-2">
          {STEPS.map((step, i) => (
            <div key={i} className="flex-1 flex flex-col items-center text-center gap-2">
              <div
                className="w-10 h-10 rounded-ht-md flex items-center justify-center"
                style={{ background: step.bg }}
              >
                <step.Icon size={18} strokeWidth={2} style={{ color: step.color }} />
              </div>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ht-text1)' }}>
                {step.title}
              </span>
              <span style={{ fontSize: 11, color: 'var(--ht-text3)', lineHeight: '14px' }}>
                {step.desc}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
