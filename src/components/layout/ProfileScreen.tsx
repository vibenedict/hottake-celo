'use client'

import { motion } from 'framer-motion'
import { Copy, ExternalLink, LogOut, ChevronRight, CheckCircle, TrendingUp, Flame, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { useMiniPay } from '@/hooks/useMiniPay'
import { shortenAddress } from '@/lib/questions'

const MOCK_HISTORY = [
  { date: 'Yesterday', question: 'Is pineapple on pizza acceptable?', vote: 'yes', prediction: 32, consensus: 34, won: true,  amount: 1.24 },
  { date: 'Jun 30',    question: 'Should you ghost if they bore you?', vote: 'no',  prediction: 75, consensus: 72, won: true,  amount: 0.85 },
  { date: 'Jun 29',    question: 'Is skipping leg day fine?',          vote: 'no',  prediction: 20, consensus: 19, won: true,  amount: 0.60 },
  { date: 'Jun 28',    question: 'WFH better than office?',            vote: 'yes', prediction: 80, consensus: 61, won: false, amount: 0 },
  { date: 'Jun 27',    question: 'Should couples split 50/50?',        vote: 'no',  prediction: 40, consensus: 55, won: false, amount: 0 },
]

export function ProfileScreen() {
  const { address, balance, balanceSymbol, disconnect } = useMiniPay()
  const [copied, setCopied] = useState(false)

  const copyAddress = () => {
    if (!address) return
    navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const totalWon = MOCK_HISTORY.filter((h) => h.won).reduce((s, h) => s + h.amount, 0)
  const winRate  = Math.round((MOCK_HISTORY.filter((h) => h.won).length / MOCK_HISTORY.length) * 100)
  const streak   = 3

  return (
    <div className="ht-page">
      <div className="space-y-3 pb-6">

        {/* Profile header */}
        <div
          className="px-4 pt-4 pb-5"
          style={{ borderBottom: '1px solid var(--ht-border)', background: 'var(--ht-surface)' }}
        >
          <div className="flex items-start gap-4 mb-4">
            <Avatar address={address} size={64} hasStory />

            {/* Stats */}
            <div className="flex-1 flex justify-around pt-1">
              {[
                { value: String(MOCK_HISTORY.length), label: 'Votes' },
                { value: `${winRate}%`,               label: 'Win rate' },
                { value: String(streak),              label: 'Streak',
                  suffix: <Flame size={13} fill="var(--ht-coral)" style={{ color: 'var(--ht-coral)', display: 'inline', marginLeft: 2 }} /> },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col items-center gap-0.5">
                  <span
                    className="ht-mono font-bold flex items-center"
                    style={{ fontSize: 18, color: 'var(--ht-text1)' }}
                  >
                    {stat.value}{stat.suffix}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--ht-text3)' }}>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="ht-display" style={{ fontSize: 16, color: 'var(--ht-text1)', marginBottom: 2 }}>
            {address ? shortenAddress(address) : 'Anonymous'}
          </p>
          <p className="ht-mono" style={{ fontSize: 12, color: 'var(--ht-text3)', marginBottom: 10 }}>
            Celo Blockchain · HotTake Player
          </p>

          {address && (
            <button
              onClick={copyAddress}
              className="flex items-center gap-2 px-3 py-2 rounded-ht-md transition-all active:scale-95"
              style={{
                background: 'var(--ht-surface)',
                border: '1px solid var(--ht-border-strong)',
              }}
            >
              <span className="ht-mono" style={{ fontSize: 12, color: 'var(--ht-text2)' }}>
                {address.slice(0, 18)}…
              </span>
              {copied
                ? <CheckCircle size={13} style={{ color: 'var(--ht-green)', flexShrink: 0 }} />
                : <Copy size={13} style={{ color: 'var(--ht-text3)', flexShrink: 0 }} />
              }
            </button>
          )}
        </div>

        {/* Balance card */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mx-4">
          <div
            className="rounded-ht-md overflow-hidden"
            style={{ border: '1px solid var(--ht-border)' }}
          >
            {/* Balance top */}
            <div
              className="px-4 py-4"
              style={{
                background: 'var(--ht-surface)',
                borderBottom: '1px solid var(--ht-border)',
              }}
            >
              <p style={{ fontSize: 12, color: 'var(--ht-text3)', marginBottom: 4 }}>{balanceSymbol} Balance</p>
              <p className="ht-mono font-semibold" style={{ fontSize: 34, color: 'var(--ht-text1)', lineHeight: 1 }}>
                ${balance}
              </p>
              <p className="ht-mono" style={{ fontSize: 12, color: 'var(--ht-text3)', marginTop: 4 }}>≈ {balance} USD · Celo</p>
            </div>

            {/* Won / Spent */}
            <div
              className="grid grid-cols-2 divide-x"
              style={{ background: 'var(--ht-surface)', borderColor: 'var(--ht-border)' }}
            >
              <div className="p-4 text-center" style={{ borderRight: '1px solid var(--ht-border)' }}>
                <div className="flex items-center justify-center gap-1 mb-0.5">
                  <TrendingUp size={13} strokeWidth={2} style={{ color: 'var(--ht-green)' }} />
                  <span className="ht-mono font-bold" style={{ fontSize: 18, color: 'var(--ht-text1)' }}>
                    ${totalWon.toFixed(2)}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--ht-text3)' }}>Total won</p>
              </div>
              <div className="p-4 text-center">
                <span className="ht-mono font-bold" style={{ fontSize: 18, color: 'var(--ht-text1)' }}>
                  ${(MOCK_HISTORY.length * 0.05).toFixed(2)}
                </span>
                <p style={{ fontSize: 12, color: 'var(--ht-text3)' }}>Total spent</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Vote history */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="px-4">
          <p className="ht-mono" style={{ fontSize: 12, fontWeight: 600, color: 'var(--ht-text3)', marginBottom: 10, letterSpacing: '.04em' }}>
            VOTE HISTORY
          </p>
          <div className="ht-card overflow-hidden">
            {MOCK_HISTORY.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + i * 0.04 }}
                className="flex items-center gap-3 px-4 py-3"
                style={{ borderBottom: i < MOCK_HISTORY.length - 1 ? '1px solid var(--ht-border)' : 'none' }}
              >
                {/* Icon */}
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: item.won ? 'var(--ht-green-dim)' : 'var(--ht-red-dim)' }}
                >
                  {item.won
                    ? <CheckCircle size={15} strokeWidth={2.5} style={{ color: 'var(--ht-green)' }} />
                    : <XCircle    size={15} strokeWidth={2.5} style={{ color: 'var(--ht-red)'   }} />
                  }
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p style={{ fontSize: 13, color: 'var(--ht-text1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.question}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      className="inline-block rounded px-1.5 py-0.5 font-semibold ht-mono"
                      style={{
                        fontSize: 10,
                        background: item.vote === 'yes' ? 'var(--ht-green-dim)' : 'var(--ht-red-dim)',
                        color: item.vote === 'yes' ? 'var(--ht-green)' : 'var(--ht-red)',
                      }}
                    >
                      {item.vote.toUpperCase()}
                    </span>
                    <span className="ht-mono" style={{ fontSize: 11, color: 'var(--ht-text3)' }}>
                      Pred {item.prediction}% · Was {item.consensus}%
                    </span>
                  </div>
                </div>

                {/* Amount */}
                <div className="text-right flex-shrink-0">
                  <p className="ht-mono font-bold" style={{ fontSize: 13, color: item.won ? 'var(--ht-green)' : 'var(--ht-red)' }}>
                    {item.won ? `+$${item.amount.toFixed(2)}` : '-$0.05'}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--ht-text3)' }}>{item.date}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Settings */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mx-4">
          <div className="ht-card overflow-hidden">
            <a
              href={`https://celoscan.io/address/${address}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-4 transition-colors"
              style={{ borderBottom: '1px solid var(--ht-border)' }}
            >
              <ExternalLink size={17} style={{ color: 'var(--ht-text2)' }} />
              <span style={{ flex: 1, fontSize: 14, fontWeight: 500, color: 'var(--ht-text1)' }}>
                View on CeloScan
              </span>
              <ChevronRight size={15} style={{ color: 'var(--ht-text3)' }} />
            </a>

            <button
              onClick={() => disconnect()}
              className="w-full flex items-center gap-3 px-4 py-4 active:opacity-70 transition-opacity"
            >
              <LogOut size={17} style={{ color: 'var(--ht-red)' }} />
              <span style={{ flex: 1, textAlign: 'left', fontSize: 14, fontWeight: 500, color: 'var(--ht-red)' }}>
                Disconnect Wallet
              </span>
            </button>
          </div>
        </motion.div>

        <p className="text-center ht-mono" style={{ fontSize: 11, color: 'var(--ht-text3)' }}>
          HotTake v1.0 · Built on Celo · USDC &amp; USDT
        </p>
      </div>
    </div>
  )
}
