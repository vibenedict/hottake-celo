'use client'

import { useState, useCallback } from 'react'
import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
  useAccount,
} from 'wagmi'
import { parseUnits } from 'viem'
import { celo } from 'wagmi/chains'
import { HOTTAKE_ABI, CUSD_ABI, CONTRACTS } from '@/contracts/abi'
import { UserVote } from '@/types'

const VOTE_FEE = parseUnits('0.05', 18)

export function useHotTake() {
  const { address } = useAccount()
  const [pendingVote, setPendingVote] = useState<UserVote | null>(null)
  const [step, setStep] = useState<'idle' | 'approving' | 'voting' | 'done' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  // ── Read current round ──────────────────────────────────────────────────────
  const { data: roundIdRaw } = useReadContract({
    address: CONTRACTS.HOTTAKE,
    abi: HOTTAKE_ABI,
    functionName: 'currentRoundId',
    chainId: celo.id,
  })

  const roundId = roundIdRaw as bigint | undefined

  const { data: roundData, refetch: refetchRound } = useReadContract({
    address: CONTRACTS.HOTTAKE,
    abi: HOTTAKE_ABI,
    functionName: 'getRound',
    args: roundId ? [roundId] : undefined,
    chainId: celo.id,
    query: { enabled: !!roundId },
  })

  // ── Read user's existing vote ───────────────────────────────────────────────
  const { data: userVoteData, refetch: refetchVote } = useReadContract({
    address: CONTRACTS.HOTTAKE,
    abi: HOTTAKE_ABI,
    functionName: 'getVote',
    args: roundId && address ? [roundId, address] : undefined,
    chainId: celo.id,
    query: { enabled: !!roundId && !!address },
  })

  // ── Check cUSD allowance ────────────────────────────────────────────────────
  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: CONTRACTS.CUSD_MAINNET,
    abi: CUSD_ABI,
    functionName: 'allowance',
    args: address ? [address, CONTRACTS.HOTTAKE] : undefined,
    chainId: celo.id,
    query: { enabled: !!address },
  })

  // ── Write: approve cUSD ─────────────────────────────────────────────────────
  const {
    writeContract: writeApprove,
    data: approveTxHash,
    isPending: isApproving,
  } = useWriteContract()

  const { isSuccess: approveConfirmed } = useWaitForTransactionReceipt({
    hash: approveTxHash,
    chainId: celo.id,
  })

  // ── Write: cast vote ────────────────────────────────────────────────────────
  const {
    writeContract: writeVote,
    data: voteTxHash,
    isPending: isVotePending,
  } = useWriteContract()

  const { isSuccess: voteConfirmed, isLoading: voteWaiting } =
    useWaitForTransactionReceipt({
      hash: voteTxHash,
      chainId: celo.id,
    })

  // ── Write: claim winnings ───────────────────────────────────────────────────
  const {
    writeContract: writeClaim,
    data: claimTxHash,
    isPending: isClaiming,
  } = useWriteContract()

  const { isSuccess: claimConfirmed } = useWaitForTransactionReceipt({
    hash: claimTxHash,
    chainId: celo.id,
  })

  // ── Cast vote flow ──────────────────────────────────────────────────────────
  const castVote = useCallback(
    async (votedYes: boolean, prediction: number) => {
      if (!address || !roundId) return
      setError(null)

      try {
        const needsApproval = !allowance || (allowance as bigint) < VOTE_FEE

        if (needsApproval) {
          setStep('approving')
          writeApprove({
            address: CONTRACTS.CUSD_MAINNET,
            abi: CUSD_ABI,
            functionName: 'approve',
            args: [CONTRACTS.HOTTAKE, VOTE_FEE * 100n], // approve 100x for convenience
            chainId: celo.id,
          })
        } else {
          setStep('voting')
          writeVote({
            address: CONTRACTS.HOTTAKE,
            abi: HOTTAKE_ABI,
            functionName: 'vote',
            args: [votedYes, prediction],
            chainId: celo.id,
          })
        }

        setPendingVote({
          questionId: Number(roundId),
          vote: votedYes ? 'yes' : 'no',
          prediction,
          timestamp: Date.now(),
        })
      } catch (e: unknown) {
        setStep('error')
        setError(e instanceof Error ? e.message : 'Transaction failed')
      }
    },
    [address, roundId, allowance, writeApprove, writeVote]
  )

  // After approval confirmed, auto-submit vote
  const submitVoteAfterApproval = useCallback(() => {
    if (!pendingVote || !roundId) return
    setStep('voting')
    writeVote({
      address: CONTRACTS.HOTTAKE,
      abi: HOTTAKE_ABI,
      functionName: 'vote',
      args: [pendingVote.vote === 'yes', pendingVote.prediction],
      chainId: celo.id,
    })
  }, [pendingVote, roundId, writeVote])

  const claimWinnings = useCallback(() => {
    if (!roundId) return
    writeClaim({
      address: CONTRACTS.HOTTAKE,
      abi: HOTTAKE_ABI,
      functionName: 'claimWinnings',
      args: [roundId],
      chainId: celo.id,
    })
  }, [roundId, writeClaim])

  // Derive display data
  const round = roundData as
    | {
        roundId: bigint
        yesCount: bigint
        noCount: bigint
        pool: bigint
        deadline: bigint
        settled: boolean
        finalConsensus: number
      }
    | undefined

  const userVote = userVoteData as
    | { votedYes: boolean; prediction: number; timestamp: bigint; claimed: boolean }
    | undefined

  const hasVoted = userVote && userVote.timestamp > 0n
  const totalVotes = round ? Number(round.yesCount) + Number(round.noCount) : 0
  const yesPercent =
    totalVotes > 0 ? Math.round((Number(round?.yesCount ?? 0) / totalVotes) * 100) : 50
  const noPercent = 100 - yesPercent
  const poolCUSD = round ? Number(round.pool) / 1e18 : 0

  return {
    // Round state
    roundId,
    round,
    totalVotes,
    yesPercent,
    noPercent,
    poolCUSD,
    // User state
    hasVoted,
    userVote,
    pendingVote,
    // Actions
    castVote,
    submitVoteAfterApproval,
    claimWinnings,
    // TX state
    step,
    error,
    isApproving,
    isVotePending,
    voteWaiting,
    voteConfirmed,
    approveConfirmed,
    isClaiming,
    claimConfirmed,
    voteTxHash,
    // Refresh
    refetchRound,
    refetchVote,
    refetchAllowance,
  }
}
