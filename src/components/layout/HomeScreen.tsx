'use client'

import { motion } from 'framer-motion'
import { Flame, Heart, Dumbbell, Music2, DollarSign, Star, Cpu, type LucideProps } from 'lucide-react'
import { ForwardRefExoticComponent, RefAttributes } from 'react'
import { DailyQuestionCard } from '@/components/voting/DailyQuestionCard'
import { HowItWorksCard } from '@/components/voting/HowItWorksCard'
import { CountdownTimer } from '@/components/ui/CountdownTimer'
import { TickerMarquee } from '@/components/ui/TickerMarquee'
import { getTodayQuestion } from '@/lib/questions'
import { TOKENS, type TokenKey } from '@/contracts/abi'

type LucideIcon = ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>>

interface HomeScreenProps {
  yesPercent: number
  noPercent: number
  totalVotes: number
  poolAmount: number
  tokenSymbol: string
  selectedToken: TokenKey
  onTokenChange: (t: TokenKey) => void
  hasVoted: boolean
  userVoteChoice?: 'yes' | 'no'
  userPrediction?: number
  onVotePress: (choice?: 'yes' | 'no') => void
}

const CATEGORIES: { Icon: LucideIcon; label: string; accent: string }[] = [
  { Icon: Flame,      label: 'Today',   accent: 'var(--ht-coral)' },
  { Icon: Heart,      label: 'Love',    accent: 'var(--ht-red)'   },
  { Icon: Dumbbell,   label: 'Sports',  accent: 'var(--ht-text2)' },
  { Icon: Music2,     label: 'Hip-Hop', accent: 'var(--ht-text2)' },
  { Icon: DollarSign, label: 'Money',   accent: 'var(--ht-green)' },
  { Icon: Star,       label: 'Pop',     accent: 'var(--ht-text2)' },
  { Icon: Cpu,        label: 'Tech',    accent: 'var(--ht-text2)' },
]

const TICKER_ITEMS = [
  { label: 'nova.eth called 61%',  outcome: 'yes' as const },
  { label: 'gm_dara called 58%',   outcome: 'no'  as const },
  { label: '0xkelz called 70%',    outcome: 'yes' as const },
  { label: 'rae.eth called 44%',   outcome: 'no'  as const },
]

export function HomeScreen({
  yesPercent,
  noPercent,
  totalVotes,
  poolAmount,
  tokenSymbol,
  selectedToken,
  onTokenChange,
  hasVoted,
  userVoteChoice,
  userPrediction,
  onVotePress,
}: HomeScreenProps) {
  const question = getTodayQuestion()

  return (
    <div className="ht-page">

      <TickerMarquee items={TICKER_ITEMS} />

      {/* Token switcher — each stablecoin is its own game */}
      <div className="flex items-center justify-between px-4 pt-3">
        <span className="ht-mono" style={{ fontSize: 10, color: 'var(--ht-text3)', letterSpacing: '.06em' }}>
          PLAYING IN
        </span>
        <div className="flex gap-1 p-0.5 rounded-ht-sm" style={{ background: 'var(--ht-surface)', border: '1px solid var(--ht-border)' }}>
          {(Object.keys(TOKENS) as TokenKey[]).map((t) => {
            const active = t === selectedToken
            return (
              <button
                key={t}
                onClick={() => onTokenChange(t)}
                className="ht-mono font-bold rounded-ht-sm transition-all active:scale-95"
                style={{
                  padding: '5px 12px',
                  fontSize: 11,
                  letterSpacing: '.04em',
                  background: active ? 'var(--ht-coral)' : 'transparent',
                  color: active ? 'black' : 'var(--ht-text2)',
                }}
              >
                {t}
              </button>
            )
          })}
        </div>
      </div>

      {/* Category bar */}
      <div className="flex items-center gap-3 px-4 pt-3 pb-3 overflow-x-auto no-scrollbar">
        {CATEGORIES.map(({ Icon, label, accent }, i) => {
          const isActive = i === 0
          return (
            <motion.button
              key={label}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              className="flex flex-col items-center gap-1.5 flex-shrink-0 active:scale-90 transition-transform"
            >
              <div
                className="rounded-full flex items-center justify-center"
                style={{
                  width: 52,
                  height: 52,
                  background: isActive ? 'var(--ht-coral)' : 'var(--ht-surface)',
                  border: isActive ? 'none' : '1px solid var(--ht-border)',
                }}
              >
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  style={{ color: isActive ? 'black' : accent }}
                />
              </div>
              <span style={{
                fontSize: 10,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--ht-text1)' : 'var(--ht-text3)',
              }}>
                {label}
              </span>
            </motion.button>
          )
        })}
      </div>

      <div className="ht-divider mx-4" />

      {/* Main card */}
      <DailyQuestionCard
        question={question}
        yesPercent={yesPercent}
        noPercent={noPercent}
        totalVotes={totalVotes}
        poolAmount={poolAmount}
        tokenSymbol={tokenSymbol}
        hasVoted={hasVoted}
        userVote={userVoteChoice}
        onVotePress={onVotePress}
      />

      {/* Open / not voted */}
      {!hasVoted && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mx-4 mt-3"
          >
            <div
              className="rounded-ht-md px-4 py-3 flex items-center justify-between"
              style={{ background: 'var(--ht-surface)', border: '1px solid var(--ht-border)' }}
            >
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ht-text1)' }}>
                  Market closes at midnight
                </p>
                <p className="ht-mono" style={{ fontSize: 12, color: 'var(--ht-text3)', marginTop: 1 }}>
                  Don&apos;t miss today&apos;s pool
                </p>
              </div>
              <CountdownTimer compact />
            </div>
          </motion.div>

          <HowItWorksCard />
        </>
      )}

      {/* Waiting — voted, not yet settled */}
      {hasVoted && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mx-4 mt-3 flex items-center gap-2"
          >
            <span className="ht-blink-dot" />
            <span
              className="ht-mono font-bold"
              style={{ fontSize: 10.5, color: 'var(--ht-coral)', letterSpacing: '.06em' }}
            >
              POSITION LOCKED
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mx-4 mt-2"
          >
            <div className="ht-card p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="ht-mono" style={{ fontSize: 10, color: 'var(--ht-text3)', letterSpacing: '.05em', marginBottom: 4 }}>
                    YOUR VOTE
                  </p>
                  <p
                    className="ht-mono font-bold"
                    style={{ fontSize: 16, color: userVoteChoice === 'yes' ? 'var(--ht-green)' : 'var(--ht-red)' }}
                  >
                    {userVoteChoice?.toUpperCase()}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p className="ht-mono" style={{ fontSize: 10, color: 'var(--ht-text3)', letterSpacing: '.05em', marginBottom: 4 }}>
                    YOUR CALL
                  </p>
                  <p className="ht-mono font-bold" style={{ fontSize: 16, color: 'var(--ht-text1)' }}>
                    {userPrediction ?? '—'}%
                  </p>
                </div>
              </div>

              <div className="ht-divider mb-4" />

              <p className="ht-mono" style={{ fontSize: 10, color: 'var(--ht-text3)', letterSpacing: '.05em', marginBottom: 8 }}>
                LIVE CONSENSUS · {totalVotes.toLocaleString()} VOTES
              </p>
              <div
                className="relative overflow-hidden mb-2"
                style={{ height: 8, borderRadius: 999, background: 'var(--ht-red-dim)' }}
              >
                <div
                  className="absolute left-0 top-0 bottom-0 transition-all duration-700"
                  style={{ width: `${yesPercent}%`, background: 'var(--ht-green)' }}
                />
                {userPrediction !== undefined && (
                  <div
                    className="absolute"
                    style={{ left: `${userPrediction}%`, top: -4, width: 2, height: 16, background: 'var(--ht-text1)' }}
                  />
                )}
              </div>
              <div className="flex justify-between ht-mono" style={{ fontSize: 11, color: 'var(--ht-text2)' }}>
                <span>{yesPercent}% YES so far</span>
                <span>marker = your call</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mx-4 mt-3"
          >
            <div className="ht-card py-4 text-center">
              <CountdownTimer />
            </div>
          </motion.div>
        </>
      )}

      <div className="h-6" />
    </div>
  )
}
