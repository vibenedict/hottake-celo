'use client'

import { motion } from 'framer-motion'
import { Sparkles, CheckCircle } from 'lucide-react'
import { DailyQuestion } from '@/types'
import { CategoryPill } from '@/components/ui/CategoryPill'
import { PoolBadge } from '@/components/ui/PoolBadge'
import { VoteBar } from '@/components/ui/VoteBar'
import { QuestionIcon } from '@/components/ui/QuestionIcon'

interface DailyQuestionCardProps {
  question: DailyQuestion
  yesPercent: number
  noPercent: number
  totalVotes: number
  poolAmount: number
  tokenSymbol: string
  hasVoted: boolean
  userVote?: 'yes' | 'no'
  onVotePress: (choice?: 'yes' | 'no') => void
}

export function DailyQuestionCard({
  question,
  yesPercent,
  noPercent,
  totalVotes,
  poolAmount,
  tokenSymbol,
  hasVoted,
  userVote,
  onVotePress,
}: DailyQuestionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="mx-4 mt-3"
    >
      <div className="ht-card overflow-hidden">

        {/* Header */}
        <div className="px-4 pt-4 pb-4" style={{ borderBottom: '1px solid var(--ht-border)' }}>
          <div className="flex items-center justify-between mb-3">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-ht-sm"
              style={{ background: 'var(--ht-coral-dim)', border: '1px solid rgba(232,92,52,0.2)' }}
            >
              <Sparkles size={11} style={{ color: 'var(--ht-coral)' }} />
              <span className="ht-mono" style={{ fontSize: 11, fontWeight: 600, color: 'var(--ht-coral)', letterSpacing: '0.04em' }}>
                TODAY
              </span>
            </div>
            <CategoryPill category={question.category} />
          </div>

          {/* Icon + question */}
          <div className="flex items-start gap-3">
            <div
              className="w-11 h-11 rounded-ht-md flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--ht-surface)', border: '1px solid var(--ht-border)' }}
            >
              <QuestionIcon category={question.category} size={22} />
            </div>
            <h2
              className="ht-display leading-snug flex-1"
              style={{ fontSize: 19, color: 'var(--ht-text1)' }}
            >
              {question.question}
            </h2>
          </div>
        </div>

        {/* Stats row */}
        <div
          className="flex items-center justify-between px-4 py-2.5"
          style={{ borderBottom: '1px solid var(--ht-border)' }}
        >
          <PoolBadge amount={poolAmount} voterCount={totalVotes} symbol={tokenSymbol} />
          <span className="ht-mono" style={{ fontSize: 12, color: 'var(--ht-text3)', fontWeight: 500 }}>
            Entry: <span style={{ color: 'var(--ht-text2)' }}>$0.05 {tokenSymbol}</span>
          </span>
        </div>

        {/* Vote / results */}
        <div className="px-4 py-4">
          {hasVoted ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle
                  size={15}
                  strokeWidth={2.5}
                  style={{ color: userVote === 'yes' ? 'var(--ht-green)' : 'var(--ht-red)', flexShrink: 0 }}
                />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ht-text2)' }}>
                  Voted{' '}
                  <span style={{ color: userVote === 'yes' ? 'var(--ht-green)' : 'var(--ht-red)' }}>
                    {userVote === 'yes' ? question.yesLabel : question.noLabel}
                  </span>
                </span>
              </div>
              <VoteBar
                yesPercent={yesPercent}
                noPercent={noPercent}
                yesLabel={question.yesLabel}
                noLabel={question.noLabel}
              />
              <p className="text-center ht-mono" style={{ fontSize: 12, color: 'var(--ht-text3)' }}>
                Live · updates in real time
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-2">
                <button
                  onClick={() => onVotePress('yes')}
                  className="ht-btn-outline-yes flex-1"
                  style={{ padding: 14, fontSize: 13.5 }}
                >
                  {question.yesLabel}
                </button>
                <button
                  onClick={() => onVotePress('no')}
                  className="ht-btn-outline-no flex-1"
                  style={{ padding: 14, fontSize: 13.5 }}
                >
                  {question.noLabel}
                </button>
              </div>

              <p className="text-center ht-mono" style={{ fontSize: 11.5, color: 'var(--ht-text3)' }}>
                Predict the consensus → win the pool
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
