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
import { HOTTAKE_ABI, ERC20_ABI, TOKENS, DEFAULT_TOKEN, type TokenKey } from '@/contracts/abi'
import { UserVote } from '@/types'

/**
 * Contract hook for a single HotTake game, parameterized by stablecoin.
 * Each token (USDT / USDC) is a separate deployed instance; pass the token key
 * to route all reads/writes to that instance and its ERC-20.
 */
export function useHotTake(tokenKey: TokenKey = DEFAULT_TOKEN) {
  const cfg = TOKENS[tokenKey]
  const CONTRACT = cfg.contract
  const TOKEN = cfg.token
  const DECIMALS = cfg.decimals
  const UNIT = 10 ** DECIMALS
  const VOTE_FEE = parseUnits('0.05', DECIMALS)

  const { address } = useAccount()
  const [pendingVote, setPendingVote] = useState<UserVote | null>(null)
  const [step, setStep] = useState<'idle' | 'approving' | 'voting' | 'done' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  // ── Read current round ──────────────────────────────────────────────────────
  const { data: roundIdRaw } = useReadContract({
    address: CONTRACT,
    abi: HOTTAKE_ABI,
    functionName: 'currentRoundId',
    chainId: celo.id,
  })

  const roundId = roundIdRaw as bigint | undefined

  const { data: roundData, refetch: refetchRound } = useReadContract({
    address: CONTRACT,
    abi: HOTTAKE_ABI,
    functionName: 'getRound',
    args: roundId ? [roundId] : undefined,
    chainId: celo.id,
    query: { enabled: !!roundId },
  })

  // ── Read user's existing vote ───────────────────────────────────────────────
  const { data: userVoteData, refetch: refetchVote } = useReadContract({
    address: CONTRACT,
    abi: HOTTAKE_ABI,
    functionName: 'getVote',
    args: roundId && address ? [roundId, address] : undefined,
    chainId: celo.id,
    query: { enabled: !!roundId && !!address },
  })

  // ── Read caller's payout for this round (set at settlement) ──────────────────
  const { data: payoutRaw, refetch: refetchPayout } = useReadContract({
    address: CONTRACT,
    abi: HOTTAKE_ABI,
    functionName: 'getPayout',
    args: roundId && address ? [roundId, address] : undefined,
    chainId: celo.id,
    query: { enabled: !!roundId && !!address },
  })

  // ── Check token allowance ───────────────────────────────────────────────────
  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: TOKEN,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: address ? [address, CONTRACT] : undefined,
    chainId: celo.id,
    query: { enabled: !!address },
  })

  // ── Write: approve token ────────────────────────────────────────────────────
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
            address: TOKEN,
            abi: ERC20_ABI,
            functionName: 'approve',
            args: [CONTRACT, VOTE_FEE * 100n], // approve 100x for convenience
            chainId: celo.id,
          })
        } else {
          setStep('voting')
          writeVote({
            address: CONTRACT,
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
    [address, roundId, allowance, VOTE_FEE, TOKEN, CONTRACT, writeApprove, writeVote]
  )

  // After approval confirmed, auto-submit vote
  const submitVoteAfterApproval = useCallback(() => {
    if (!pendingVote || !roundId) return
    setStep('voting')
    writeVote({
      address: CONTRACT,
      abi: HOTTAKE_ABI,
      functionName: 'vote',
      args: [pendingVote.vote === 'yes', pendingVote.prediction],
      chainId: celo.id,
    })
  }, [pendingVote, roundId, CONTRACT, writeVote])

  const claimWinnings = useCallback(() => {
    if (!roundId) return
    writeClaim({
      address: CONTRACT,
      abi: HOTTAKE_ABI,
      functionName: 'claimWinnings',
      args: [roundId],
      chainId: celo.id,
    })
  }, [roundId, CONTRACT, writeClaim])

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
  const poolAmount = round ? Number(round.pool) / UNIT : 0
  const claimable = payoutRaw ? Number(payoutRaw as bigint) / UNIT : 0

  return {
    // Token context
    tokenKey,
    tokenSymbol: cfg.symbol,
    tokenDecimals: DECIMALS,
    // Round state
    roundId,
    round,
    totalVotes,
    yesPercent,
    noPercent,
    poolAmount,
    // User state
    hasVoted,
    userVote,
    pendingVote,
    claimable,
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
    refetchPayout,
    refetchAllowance,
  }
}
