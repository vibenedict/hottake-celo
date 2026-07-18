'use client'

import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye } from 'lucide-react'
import { AppScreen } from '@/types'
import { TopHeader } from '@/components/layout/TopHeader'
import { BottomNav } from '@/components/layout/BottomNav'
import { HomeScreen } from '@/components/layout/HomeScreen'
import { WalletConnect } from '@/components/layout/WalletConnect'
import { ProfileScreen } from '@/components/layout/ProfileScreen'
import { ResultsScreen } from '@/components/results/ResultsScreen'
import { LeaderboardScreen } from '@/components/leaderboard/LeaderboardScreen'
import { VoteModal } from '@/components/voting/VoteModal'
import { Toast } from '@/components/ui/Toast'
import { useMiniPay } from '@/hooks/useMiniPay'
import { useHotTake } from '@/hooks/useHotTake'
import { getTodayQuestion } from '@/lib/questions'
import { DEFAULT_TOKEN, type TokenKey } from '@/contracts/abi'

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('home')
  const [voteModalOpen, setVoteModalOpen] = useState(false)
  const [preselectedVote, setPreselectedVote] = useState<'yes' | 'no' | undefined>(undefined)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)
  const [mounted, setMounted] = useState(false)
  // Demo mode: bypass wallet connect for UI preview
  const [demoMode, setDemoMode] = useState(false)
  // Selected stablecoin game (each token is a separate contract instance)
  const [token, setToken] = useState<TokenKey>(DEFAULT_TOKEN)

  const { isConnected } = useMiniPay()
  const {
    tokenSymbol,
    yesPercent,
    noPercent,
    totalVotes,
    poolAmount,
    hasVoted,
    userVote,
    claimable,
    castVote,
    submitVoteAfterApproval,
    claimWinnings,
    step,
    error,
    approveConfirmed,
    voteConfirmed,
    isClaiming,
    claimConfirmed,
    voteTxHash,
    refetchRound,
    refetchVote,
    round,
  } = useHotTake(token)

  const question = getTodayQuestion()

  // Hydration guard
  useEffect(() => { setMounted(true) }, [])

  // After approval confirmed, auto-submit the pending vote
  useEffect(() => {
    if (approveConfirmed) {
      submitVoteAfterApproval()
    }
  }, [approveConfirmed, submitVoteAfterApproval])

  // On vote confirmed — show success, close modal, refresh
  useEffect(() => {
    if (voteConfirmed) {
      setToast({ message: 'HotTake submitted! Results unlock at midnight.', type: 'success' })
      refetchRound()
      refetchVote()
      setTimeout(() => setVoteModalOpen(false), 2200)
    }
  }, [voteConfirmed, refetchRound, refetchVote])

  // On claim confirmed
  useEffect(() => {
    if (claimConfirmed) {
      setToast({ message: 'Winnings claimed to your wallet!', type: 'success' })
      refetchVote()
    }
  }, [claimConfirmed, refetchVote])

  // On error
  useEffect(() => {
    if (step === 'error' && error) {
      setToast({ message: error, type: 'error' })
    }
  }, [step, error])

  if (!mounted) return null

  // Show wallet connect screen if not connected and not in demo mode
  if (!isConnected && !demoMode) {
    return <WalletConnect onDemoMode={() => setDemoMode(true)} />
  }

  const isSettled = round?.settled ?? false
  const finalConsensus = isSettled ? round?.finalConsensus : undefined

  // In demo mode, use mock data so the UI is fully explorable
  const displayYesPercent = demoMode && totalVotes === 0 ? 63 : yesPercent
  const displayNoPercent = demoMode && totalVotes === 0 ? 37 : noPercent
  const displayTotalVotes = demoMode && totalVotes === 0 ? 1247 : totalVotes
  const displayPool = demoMode && poolAmount === 0 ? 62.35 : poolAmount

  return (
    <div style={{ background: 'var(--ht-bg)', minHeight: '100dvh' }}>
      {/* Demo banner */}
      {demoMode && (
        <div
          className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-[200] flex items-center justify-between px-4 gap-2"
          style={{
            background: 'var(--ht-coral)',
            height: 'calc(36px + var(--safe-top))',
            paddingTop: 'var(--safe-top)',
          }}
        >
          <Eye size={13} style={{ color: 'black', flexShrink: 0 }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: 'black', flex: 1 }}>
            Demo mode — connect a wallet to play
          </span>
          <button
            onClick={() => setDemoMode(false)}
            className="font-bold rounded-lg px-2 py-1 flex-shrink-0"
            style={{ background: 'rgba(0,0,0,0.2)', color: 'black', fontSize: 11 }}
          >
            Connect
          </button>
        </div>
      )}

      {/* Global top header */}
      <TopHeader demoMode={demoMode} />

      {/* Toast notifications */}
      <AnimatePresence>
        {toast && (
          <Toast
            key={toast.message}
            message={toast.message}
            type={toast.type}
            onDismiss={() => setToast(null)}
          />
        )}
      </AnimatePresence>

      {/* Screen content */}
      <AnimatePresence mode="wait">
        {screen === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={demoMode ? { paddingTop: 32 } : {}}
          >
            <HomeScreen
              yesPercent={displayYesPercent}
              noPercent={displayNoPercent}
              totalVotes={displayTotalVotes}
              poolAmount={displayPool}
              tokenSymbol={tokenSymbol}
              selectedToken={token}
              onTokenChange={setToken}
              hasVoted={demoMode ? false : !!hasVoted}
              userVoteChoice={userVote ? (userVote.votedYes ? 'yes' : 'no') : undefined}
              userPrediction={userVote?.prediction}
              onVotePress={(choice) => {
                if (demoMode) {
                  setToast({ message: 'Connect a wallet to cast your HotTake', type: 'info' })
                  return
                }
                setPreselectedVote(choice)
                setVoteModalOpen(true)
              }}
            />
          </motion.div>
        )}

        {screen === 'results' && (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={demoMode ? { paddingTop: 32 } : {}}
          >
            <ResultsScreen
              question={question}
              yesPercent={displayYesPercent}
              noPercent={displayNoPercent}
              totalVotes={displayTotalVotes}
              poolAmount={displayPool}
              tokenSymbol={tokenSymbol}
              claimable={claimable}
              hasVoted={demoMode ? false : !!hasVoted}
              userVote={
                userVote
                  ? {
                      votedYes: userVote.votedYes,
                      prediction: userVote.prediction,
                      claimed: userVote.claimed,
                    }
                  : undefined
              }
              isSettled={isSettled}
              finalConsensus={finalConsensus}
              onClaim={claimWinnings}
              isClaiming={isClaiming}
              claimConfirmed={claimConfirmed}
              onVotePress={() => {
                if (demoMode) {
                  setToast({ message: 'Connect a wallet to cast your HotTake', type: 'info' })
                  return
                }
                setPreselectedVote(undefined)
                setVoteModalOpen(true)
              }}
            />
          </motion.div>
        )}

        {screen === 'leaderboard' && (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={demoMode ? { paddingTop: 32 } : {}}
          >
            <LeaderboardScreen />
          </motion.div>
        )}

        {screen === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={demoMode ? { paddingTop: 32 } : {}}
          >
            <ProfileScreen />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom navigation */}
      <BottomNav active={screen} onChange={setScreen} />

      {/* Vote modal — only shown when actually connected */}
      {!demoMode && (
        <VoteModal
          question={question}
          isOpen={voteModalOpen}
          onClose={() => {
            if (['approving', 'voting'].includes(step)) return
            setVoteModalOpen(false)
            setPreselectedVote(undefined)
          }}
          onSubmit={castVote}
          step={step}
          error={error}
          txHash={voteTxHash}
          preselectedVote={preselectedVote}
          tokenSymbol={tokenSymbol}
        />
      )}
    </div>
  )
}
