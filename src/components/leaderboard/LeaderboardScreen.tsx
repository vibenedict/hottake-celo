'use client'

import { motion } from 'framer-motion'
import { Trophy, Medal, DollarSign, Flame, Users, BarChart2 } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { shortenAddress } from '@/lib/questions'
import { useMiniPay } from '@/hooks/useMiniPay'

interface LeaderEntry {
  rank: number
  address: string
  vote: 'yes' | 'no'
  prediction: number
  accuracy: number
  winnings: number
}

const MOCK_LEADERS: LeaderEntry[] = [
  { rank: 1,  address: '0xabc123def456789012345678901234567890aaaa', vote: 'yes', prediction: 62, accuracy: 1,  winnings: 4.20 },
  { rank: 2,  address: '0xdef456789012345678901234567890bbbbbbbbbb', vote: 'yes', prediction: 65, accuracy: 4,  winnings: 2.80 },
  { rank: 3,  address: '0x789012345678901234567890cccccccccccccccc', vote: 'no',  prediction: 57, accuracy: 6,  winnings: 1.75 },
  { rank: 4,  address: '0x901234567890dddddddddddddddddddddddddddd', vote: 'yes', prediction: 70, accuracy: 7,  winnings: 0.95 },
  { rank: 5,  address: '0x123456789012eeeeeeeeeeeeeeeeeeeeeeeeeeee', vote: 'no',  prediction: 55, accuracy: 8,  winnings: 0.80 },
  { rank: 6,  address: '0x234567890123ffffffffffffffffffffffffffff', vote: 'yes', prediction: 72, accuracy: 9,  winnings: 0.65 },
  { rank: 7,  address: '0x345678901234aaaaaaaaaaaaaaaaaaaaaaaaaaab', vote: 'no',  prediction: 52, accuracy: 11, winnings: 0.50 },
  { rank: 8,  address: '0x456789012345bbbbbbbbbbbbbbbbbbbbbbbbbbbc', vote: 'yes', prediction: 74, accuracy: 11, winnings: 0.50 },
  { rank: 9,  address: '0x567890123456cccccccccccccccccccccccccccd', vote: 'no',  prediction: 50, accuracy: 13, winnings: 0.42 },
  { rank: 10, address: '0x67890123456dddddddddddddddddddddddddddde', vote: 'yes', prediction: 76, accuracy: 13, winnings: 0.42 },
]

const consensusPercent = 63
const RANK_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32']

export function LeaderboardScreen() {
  const { address: userAddress } = useMiniPay()

  return (
    <div className="ht-page">
      <div className="space-y-3 pb-6">

        {/* Header */}
        <div className="px-4 pt-4">
          <h2 className="ht-display" style={{ fontSize: 22, color: 'var(--ht-text1)' }}>
            Winners
          </h2>
          <p className="ht-mono" style={{ fontSize: 12, color: 'var(--ht-text3)', marginTop: 2 }}>
            Top predictors share today&apos;s prize pool
          </p>
        </div>

        {/* Podium */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mx-4">
          <div className="ht-card p-4 overflow-hidden">
            {/* Podium header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Trophy size={16} strokeWidth={2} fill="#FFD700" style={{ color: '#FFD700' }} />
                <span className="ht-display" style={{ fontSize: 15, color: 'var(--ht-text1)' }}>
                  Today&apos;s Podium
                </span>
              </div>
              <span
                className="rounded-full px-2.5 py-1 font-semibold ht-mono"
                style={{
                  fontSize: 11,
                  background: 'var(--ht-coral-dim)',
                  color: 'var(--ht-coral)',
                  border: '1px solid rgba(232,92,52,0.2)',
                }}
              >
                Consensus: {consensusPercent}% YES
              </span>
            </div>

            {/* 2nd | 1st | 3rd */}
            <div className="flex items-end justify-center gap-3">
              {[MOCK_LEADERS[1], MOCK_LEADERS[0], MOCK_LEADERS[2]].map((leader, i) => {
                const isFirst = i === 1
                const rankIndex = [1, 0, 2][i]
                return (
                  <motion.div
                    key={leader.rank}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    className="flex flex-col items-center gap-1.5"
                    style={{ flex: isFirst ? 1.2 : 1 }}
                  >
                    <Avatar address={leader.address} size={isFirst ? 48 : 36} hasStory={isFirst} />
                    <span
                      className="text-center ht-mono"
                      style={{ fontSize: 10, color: 'var(--ht-text2)', maxWidth: 64, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {shortenAddress(leader.address)}
                    </span>
                    <span
                      className="ht-mono font-bold"
                      style={{ fontSize: isFirst ? 13 : 11, color: '#FFD700' }}
                    >
                      +${leader.winnings.toFixed(2)}
                    </span>
                    <div
                      className="w-full rounded-t-ht-md flex items-center justify-center"
                      style={{
                        height: isFirst ? 72 : 52,
                        background: isFirst
                          ? 'rgba(255,215,0,0.1)'
                          : i === 0
                          ? 'rgba(192,192,192,0.08)'
                          : 'rgba(205,127,50,0.08)',
                        border: `1px solid ${RANK_COLORS[rankIndex]}30`,
                        borderBottom: 'none',
                      }}
                    >
                      <Medal
                        size={isFirst ? 26 : 20}
                        strokeWidth={1.5}
                        style={{ color: RANK_COLORS[rankIndex] }}
                        fill={RANK_COLORS[rankIndex]}
                      />
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </motion.div>

        {/* Full leaderboard */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="mx-4">
          <div className="ht-card overflow-hidden">
            {/* Column headers */}
            <div
              className="flex items-center px-4 py-2.5"
              style={{ borderBottom: '1px solid var(--ht-border)' }}
            >
              <span className="w-8 ht-mono" style={{ fontSize: 10, fontWeight: 600, color: 'var(--ht-text3)', letterSpacing: '0.06em' }}>#</span>
              <span className="flex-1 ht-mono" style={{ fontSize: 10, fontWeight: 600, color: 'var(--ht-text3)', letterSpacing: '0.06em' }}>USER</span>
              <span className="w-14 text-center ht-mono" style={{ fontSize: 10, fontWeight: 600, color: 'var(--ht-text3)', letterSpacing: '0.06em' }}>PRED.</span>
              <span className="w-14 text-center ht-mono" style={{ fontSize: 10, fontWeight: 600, color: 'var(--ht-text3)', letterSpacing: '0.06em' }}>ERROR</span>
              <span className="w-16 text-right ht-mono" style={{ fontSize: 10, fontWeight: 600, color: 'var(--ht-text3)', letterSpacing: '0.06em' }}>WINS</span>
            </div>

            {MOCK_LEADERS.map((leader, idx) => {
              const isUser = userAddress && leader.address.toLowerCase() === userAddress.toLowerCase()
              return (
                <motion.div
                  key={leader.rank}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + idx * 0.035 }}
                  className="flex items-center px-4 py-3"
                  style={{
                    borderBottom: '1px solid var(--ht-border)',
                    background: isUser ? 'rgba(232,92,52,0.06)' : 'transparent',
                  }}
                >
                  {/* Rank */}
                  <div className="w-8 flex items-center">
                    {leader.rank <= 3 ? (
                      <Medal size={18} strokeWidth={1.5} style={{ color: RANK_COLORS[leader.rank - 1] }} fill={RANK_COLORS[leader.rank - 1]} />
                    ) : (
                      <span className="ht-mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ht-text3)' }}>{leader.rank}</span>
                    )}
                  </div>

                  {/* User */}
                  <div className="flex-1 flex items-center gap-2.5 min-w-0">
                    <Avatar address={leader.address} size={30} />
                    <div className="min-w-0">
                      <p style={{ fontSize: 13, fontWeight: 600, color: isUser ? 'var(--ht-coral)' : 'var(--ht-text1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {isUser ? 'You' : shortenAddress(leader.address)}
                      </p>
                      <span
                        className="inline-block rounded px-1.5 py-0.5 font-semibold ht-mono"
                        style={{
                          fontSize: 9,
                          background: leader.vote === 'yes' ? 'var(--ht-green-dim)' : 'var(--ht-red-dim)',
                          color: leader.vote === 'yes' ? 'var(--ht-green)' : 'var(--ht-red)',
                        }}
                      >
                        {leader.vote.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Prediction */}
                  <div className="w-14 text-center">
                    <span className="ht-mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ht-text1)' }}>
                      {leader.prediction}%
                    </span>
                  </div>

                  {/* Error */}
                  <div className="w-14 text-center">
                    <span className="ht-mono" style={{
                      fontSize: 13, fontWeight: 600,
                      color: leader.accuracy <= 3 ? 'var(--ht-green)' : leader.accuracy <= 8 ? 'var(--ht-coral)' : 'var(--ht-text3)',
                    }}>
                      ±{leader.accuracy}%
                    </span>
                  </div>

                  {/* Winnings */}
                  <div className="w-16 text-right">
                    <span className="ht-mono" style={{ fontSize: 13, fontWeight: 700, color: 'var(--ht-green)' }}>
                      +${leader.winnings.toFixed(2)}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* All-time stats */}
        <AllTimeStats />
      </div>
    </div>
  )
}

function AllTimeStats() {
  const stats = [
    { label: 'Total Paid Out', value: '$1,284',  Icon: DollarSign, color: 'var(--ht-green)', bg: 'var(--ht-green-dim)' },
    { label: 'Questions',      value: '127',      Icon: Flame,      color: 'var(--ht-coral)', bg: 'var(--ht-coral-dim)' },
    { label: 'Total Voters',   value: '8,492',    Icon: Users,      color: 'var(--ht-text2)', bg: 'var(--ht-border-strong)' },
    { label: 'Avg Pool',       value: '$10.12',   Icon: BarChart2,  color: 'var(--ht-coral)', bg: 'var(--ht-coral-dim)' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="px-4">
      <p className="ht-mono" style={{ fontSize: 12, fontWeight: 600, color: 'var(--ht-text3)', marginBottom: 10, letterSpacing: '.04em' }}>ALL-TIME STATS</p>
      <div className="grid grid-cols-2 gap-2">
        {stats.map(({ label, value, Icon, color, bg }) => (
          <div key={label} className="ht-card p-4">
            <div className="w-9 h-9 rounded-ht-md flex items-center justify-center mb-3" style={{ background: bg }}>
              <Icon size={17} strokeWidth={2} style={{ color }} />
            </div>
            <p className="ht-mono font-bold" style={{ fontSize: 20, color: 'var(--ht-text1)' }}>
              {value}
            </p>
            <p style={{ fontSize: 12, color: 'var(--ht-text3)', marginTop: 2 }}>{label}</p>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
