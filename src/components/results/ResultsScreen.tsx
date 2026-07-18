'use client'

import { motion } from 'framer-motion'
import { CheckCircle, XCircle, Trophy, Target, Flame, TrendingDown, ThumbsUp } from 'lucide-react'
import { DailyQuestion } from '@/types'
import { CategoryPill } from '@/components/ui/CategoryPill'
import { VoteBar } from '@/components/ui/VoteBar'
import { PoolBadge } from '@/components/ui/PoolBadge'
import { CountdownTimer } from '@/components/ui/CountdownTimer'
import { QuestionIcon } from '@/components/ui/QuestionIcon'
import { ConsensusGauge } from '@/components/ui/ConsensusGauge'

interface ResultsScreenProps {
  question: DailyQuestion
  yesPercent: number
  noPercent: number
  totalVotes: number
  poolAmount: number
  tokenSymbol: string
  claimable: number
  hasVoted: boolean
  userVote?: { votedYes: boolean; prediction: number; claimed: boolean }
  isSettled: boolean
  finalConsensus?: number
  onClaim: () => void
  isClaiming: boolean
  claimConfirmed: boolean
  onVotePress: () => void
}

const ACCURACY_MSGS = [
  { range: [0, 3],    msg: 'Incredible! Almost perfect!',      Icon: Target,      color: 'var(--ht-green)' },
  { range: [4, 8],    msg: 'So close! Top 3 material!',        Icon: Trophy,      color: 'var(--ht-coral)' },
  { range: [9, 15],   msg: 'Nice read of the crowd!',          Icon: ThumbsUp,    color: 'var(--ht-text2)' },
  { range: [16, 30],  msg: 'Not bad, better luck tomorrow!',   Icon: TrendingDown,color: 'var(--ht-text3)' },
  { range: [31, 100], msg: 'The crowd surprised you!',         Icon: XCircle,     color: 'var(--ht-red)'   },
]

function getAccuracyMsg(error: number) {
  return ACCURACY_MSGS.find(({ range }) => error >= range[0] && error <= range[1]) ?? ACCURACY_MSGS[ACCURACY_MSGS.length - 1]
}

export function ResultsScreen({
  question, yesPercent, noPercent, totalVotes, poolAmount, tokenSymbol, claimable,
  hasVoted, userVote, isSettled, finalConsensus,
  onClaim, isClaiming, claimConfirmed, onVotePress,
}: ResultsScreenProps) {
  const predictionError = userVote && finalConsensus !== undefined
    ? Math.abs(userVote.prediction - finalConsensus) : null
  const accuracy = predictionError !== null ? getAccuracyMsg(predictionError) : null

  return (
    <div className="ht-page">
      <div className="space-y-3 pb-6">

        {/* Header */}
        <div className="px-4 pt-4 flex items-center justify-between">
          <div>
            <h2 className="ht-display" style={{ fontSize: 22, color: 'var(--ht-text1)' }}>
              Results
            </h2>
            <p className="ht-mono" style={{ fontSize: 12, color: 'var(--ht-text3)', marginTop: 2 }}>
              {isSettled ? 'SETTLED · 00:00 UTC' : 'LIVE · UPDATING'}
            </p>
          </div>
          <CountdownTimer compact />
        </div>

        {/* Consensus card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mx-4">
          <div className="ht-card overflow-hidden">
            {/* Question header */}
            <div
              className="px-4 pt-4 pb-4"
              style={{ borderBottom: '1px solid var(--ht-border)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <CategoryPill category={question.category} />
                {isSettled && (
                  <span className="ht-tag ht-tag-green flex items-center gap-1">
                    <CheckCircle size={10} strokeWidth={3} /> Settled
                  </span>
                )}
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-ht-md flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--ht-surface)', border: '1px solid var(--ht-border)' }}>
                  <QuestionIcon category={question.category} size={18} />
                </div>
                <p className="ht-display" style={{ fontSize: 16, color: 'var(--ht-text1)', lineHeight: '20px' }}>
                  {question.question}
                </p>
              </div>
            </div>

            {/* Bar + stats */}
            <div className="px-4 py-4 space-y-4">
              {isSettled && finalConsensus !== undefined ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-2"
                >
                  <ConsensusGauge
                    crowdYesPct={finalConsensus}
                    userPrediction={userVote?.prediction ?? finalConsensus}
                  />
                  <p className="ht-mono font-semibold" style={{ fontSize: 30, color: 'var(--ht-text1)', marginTop: 8 }}>
                    {finalConsensus}<span style={{ fontSize: 15, color: 'var(--ht-text3)' }}>% YES</span>
                  </p>
                  {userVote && (
                    <p className="ht-mono" style={{ fontSize: 11.5, color: 'var(--ht-text2)', marginTop: 4 }}>
                      YOUR CALL: {userVote.prediction}% · Δ{predictionError} pts
                    </p>
                  )}
                </motion.div>
              ) : (
                <VoteBar
                  yesPercent={yesPercent}
                  noPercent={noPercent}
                  yesLabel={question.yesLabel}
                  noLabel={question.noLabel}
                />
              )}
              <PoolBadge amount={poolAmount} voterCount={totalVotes} symbol={tokenSymbol} />
            </div>
          </div>
        </motion.div>

        {/* Your result */}
        {hasVoted && userVote ? (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mx-4">
            <div className="ht-card p-4">
              <p className="ht-mono" style={{ fontSize: 12, fontWeight: 600, color: 'var(--ht-text3)', marginBottom: 12, letterSpacing: '.04em' }}>
                YOUR HOTTAKE
              </p>
              <div className="flex gap-3 mb-3">
                <div className="flex-1 rounded-ht-md p-3 text-center"
                  style={{ background: 'var(--ht-surface)', border: `1.5px solid ${userVote.votedYes ? 'var(--ht-green)' : 'var(--ht-red)'}` }}>
                  <p style={{ fontSize: 11, color: 'var(--ht-text3)', marginBottom: 4 }}>You voted</p>
                  <p className="ht-mono font-bold" style={{ fontSize: 14, color: userVote.votedYes ? 'var(--ht-green)' : 'var(--ht-red)' }}>
                    {userVote.votedYes ? question.yesLabel : question.noLabel}
                  </p>
                </div>
                <div className="flex-1 rounded-ht-md p-3 text-center"
                  style={{ background: 'var(--ht-surface)', border: '1.5px solid var(--ht-border-strong)' }}>
                  <p style={{ fontSize: 11, color: 'var(--ht-text3)', marginBottom: 4 }}>You predicted</p>
                  <p className="ht-mono font-bold" style={{ fontSize: 14, color: 'var(--ht-text1)' }}>
                    {userVote.prediction}% YES
                  </p>
                </div>
              </div>

              {isSettled && finalConsensus !== undefined && accuracy && (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
                  className="rounded-ht-md p-3 mb-3 flex items-center gap-3"
                  style={{ background: `${accuracy.color}10`, border: `1px solid ${accuracy.color}30` }}
                >
                  <accuracy.Icon size={16} strokeWidth={2} style={{ color: accuracy.color, flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: accuracy.color }}>{accuracy.msg}</p>
                    <p className="ht-mono" style={{ fontSize: 12, color: 'var(--ht-text3)', marginTop: 2 }}>
                      Off by <span style={{ fontWeight: 700 }}>{predictionError}%</span> · consensus was {finalConsensus}%
                    </p>
                  </div>
                </motion.div>
              )}

              {isSettled && !userVote.claimed && !claimConfirmed && claimable > 0 && (
                <motion.button
                  whileTap={{ scale: 0.97 }} onClick={onClaim} disabled={isClaiming}
                  className="ht-btn-primary animate-ht-pulse"
                >
                  {isClaiming ? 'Claiming…' : `Claim ${claimable.toFixed(2)} ${tokenSymbol}`}
                </motion.button>
              )}

              {isSettled && !userVote.claimed && !claimConfirmed && claimable === 0 && (
                <div className="rounded-ht-md p-3 text-center"
                  style={{ border: '1px solid var(--ht-border-strong)' }}>
                  <p style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ht-text2)' }}>
                    Not close enough today — back at 00:00 UTC
                  </p>
                </div>
              )}

              {(userVote.claimed || claimConfirmed) && (
                <div className="rounded-ht-md p-3 flex items-center justify-center gap-2"
                  style={{ background: 'transparent', border: '1px solid var(--ht-green)' }}>
                  <CheckCircle size={15} strokeWidth={2.5} style={{ color: 'var(--ht-green)' }} />
                  <p className="ht-mono" style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ht-green)' }}>
                    CLAIMED ✓ {claimable > 0 ? `${claimable.toFixed(2)} ${tokenSymbol}` : ''}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mx-4">
            <div className="ht-card p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-ht-md flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--ht-red-dim)' }}>
                <Flame size={20} strokeWidth={2} style={{ color: 'var(--ht-red)' }} />
              </div>
              <div className="flex-1">
                <p className="ht-display" style={{ fontSize: 15, color: 'var(--ht-text1)' }}>Haven&apos;t voted yet?</p>
                <p className="ht-mono" style={{ fontSize: 12, color: 'var(--ht-text3)', marginTop: 2 }}>
                  Join {totalVotes.toLocaleString()} others · $0.05 {tokenSymbol}
                </p>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }} onClick={onVotePress}
                className="px-4 py-2 rounded-ht-sm font-bold uppercase flex-shrink-0"
                style={{ background: 'var(--ht-coral)', color: 'black', fontSize: 13 }}
              >
                Vote
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Past debates */}
        <PastDebates />
      </div>
    </div>
  )
}

function PastDebates() {
  const past = [
    { q: 'Is pineapple on pizza acceptable?',  yes: 34, no: 66, category: 'food'          },
    { q: 'Should you ghost if they bore you?', yes: 28, no: 72, category: 'relationships' },
    { q: 'Is skipping leg day acceptable?',    yes: 19, no: 81, category: 'sports'        },
  ] as const

  return (
    <div className="px-4">
      <p className="ht-mono" style={{ fontSize: 12, fontWeight: 600, color: 'var(--ht-text3)', marginBottom: 10, letterSpacing: '.04em' }}>
        RECENT DEBATES
      </p>
      <div className="space-y-2">
        {past.map((item, i) => (
          <div key={i} className="ht-card p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-ht-sm flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--ht-border-strong)' }}>
                <QuestionIcon category={item.category} size={15} />
              </div>
              <p style={{ fontSize: 13, color: 'var(--ht-text1)', flex: 1, lineHeight: '18px' }}>{item.q}</p>
            </div>
            <div className="flex rounded-full overflow-hidden" style={{ height: 5, background: 'var(--ht-border-strong)', gap: 2 }}>
              <div className="rounded-l-full" style={{ width: `${item.yes}%`, background: 'var(--ht-green)' }} />
              <div className="rounded-r-full" style={{ width: `${item.no}%`, background: 'var(--ht-red)' }} />
            </div>
            <div className="flex justify-between mt-2">
              <span className="ht-mono" style={{ fontSize: 11, fontWeight: 600, color: 'var(--ht-green)' }}>YES {item.yes}%</span>
              <span className="ht-mono" style={{ fontSize: 11, fontWeight: 600, color: 'var(--ht-red)' }}>NO {item.no}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
