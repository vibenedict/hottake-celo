'use client'

import { motion } from 'framer-motion'
import { Wallet, ExternalLink } from 'lucide-react'
import { useMiniPay } from '@/hooks/useMiniPay'
import { getTodayQuestion } from '@/lib/questions'

interface WalletConnectProps {
  onDemoMode: () => void
}

export function WalletConnect({ onDemoMode }: WalletConnectProps) {
  const { connectWallet, isConnecting, miniPayDetected, walletAvailable, connectError } = useMiniPay()
  const question = getTodayQuestion()

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-8 ht-grid-texture"
      style={{ background: 'var(--ht-bg)', textAlign: 'center' }}
    >
      {/* Logomark */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 18, stiffness: 200 }}
        className="flex flex-col items-center"
      >
        <div
          className="flex items-center justify-center mb-5"
          style={{
            width: 60,
            height: 60,
            borderRadius: 10,
            border: '2px solid var(--ht-coral)',
            boxShadow: '0 0 26px rgba(232,92,52,.28)',
          }}
        >
          <span className="ht-display" style={{ fontSize: 28, color: 'var(--ht-coral)' }}>H</span>
        </div>
        <h1
          className="ht-display"
          style={{ fontSize: 28, letterSpacing: '.08em', color: 'var(--ht-text1)', marginBottom: 8 }}
        >
          HOTTAKE
        </h1>
        <p
          className="ht-mono"
          style={{ fontSize: 11, color: 'var(--ht-text3)', letterSpacing: '.08em', marginBottom: 40 }}
        >
          DAILY MARKET · SETTLES 00:00 UTC
        </p>
      </motion.div>

      {/* Today's market preview */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="w-full ht-card"
        style={{ padding: 18, marginBottom: 14, textAlign: 'left' }}
      >
        <p
          className="ht-mono"
          style={{ fontSize: 10, color: 'var(--ht-text3)', letterSpacing: '.06em', marginBottom: 8 }}
        >
          TODAY&apos;S MARKET
        </p>
        <p className="ht-display" style={{ fontSize: 18, color: 'var(--ht-text1)', lineHeight: 1.2 }}>
          &quot;{question.question}&quot;
        </p>
      </motion.div>

      {/* Status */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22 }}
        className="w-full space-y-2.5"
      >
        {miniPayDetected ? (
          <div
            className="flex items-center justify-center gap-2 py-2.5 rounded-ht-md"
            style={{ background: 'var(--ht-green-dim)', border: '1px solid rgba(53,208,127,0.3)' }}
          >
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--ht-green)' }} />
            <span className="ht-mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--ht-green)' }}>
              MiniPay detected — connecting…
            </span>
          </div>
        ) : walletAvailable ? (
          <div
            className="flex items-center justify-center gap-2 py-2.5 rounded-ht-md"
            style={{ background: 'var(--ht-coral-dim)', border: '1px solid rgba(232,92,52,0.3)' }}
          >
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--ht-coral)' }} />
            <span className="ht-mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--ht-coral)' }}>
              Wallet detected — ready to connect
            </span>
          </div>
        ) : (
          <div
            className="flex items-center justify-center py-2.5 rounded-ht-md"
            style={{ background: 'var(--ht-surface)', border: '1px solid var(--ht-border)' }}
          >
            <span className="ht-mono" style={{ fontSize: 11, color: 'var(--ht-text3)' }}>
              Best in MiniPay · also works with MetaMask
            </span>
          </div>
        )}

        {connectError && (
          <div
            className="px-4 py-3 rounded-ht-md"
            style={{ background: 'var(--ht-red-dim)', border: '1px solid rgba(232,70,95,0.3)' }}
          >
            <p className="text-center ht-mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--ht-red)' }}>
              {connectError.message.includes('rejected')
                ? 'Connection rejected — please approve in your wallet'
                : 'No wallet found. Install MetaMask or use MiniPay.'}
            </p>
          </div>
        )}

        <button
          onClick={connectWallet}
          disabled={isConnecting || miniPayDetected}
          className="ht-btn-primary"
          style={{ opacity: isConnecting || miniPayDetected ? 0.7 : 1 }}
        >
          {isConnecting || miniPayDetected ? (
            <>
              <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              Connecting…
            </>
          ) : walletAvailable ? (
            <>
              <Wallet size={17} />
              Connect Wallet
            </>
          ) : (
            <>
              <ExternalLink size={16} />
              Install MetaMask
            </>
          )}
        </button>

        <button
          onClick={onDemoMode}
          className="w-full text-center underline"
          style={{ fontSize: 12, color: 'var(--ht-text3)', padding: '12px 0' }}
        >
          Explore demo mode instead
        </button>
      </motion.div>
    </div>
  )
}
