export const HOTTAKE_ABI = [
  // View
  {
    name: 'currentRoundId',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'nextMidnight',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'getRound',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'roundId', type: 'uint256' }],
    outputs: [
      {
        type: 'tuple',
        components: [
          { name: 'roundId', type: 'uint256' },
          { name: 'yesCount', type: 'uint256' },
          { name: 'noCount', type: 'uint256' },
          { name: 'pool', type: 'uint256' },
          { name: 'deadline', type: 'uint256' },
          { name: 'settled', type: 'bool' },
          { name: 'finalConsensus', type: 'uint8' },
        ],
      },
    ],
  },
  {
    name: 'getVote',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'roundId', type: 'uint256' },
      { name: 'voter', type: 'address' },
    ],
    outputs: [
      {
        type: 'tuple',
        components: [
          { name: 'votedYes', type: 'bool' },
          { name: 'prediction', type: 'uint8' },
          { name: 'timestamp', type: 'uint256' },
          { name: 'claimed', type: 'bool' },
        ],
      },
    ],
  },
  {
    name: 'getVoterCount',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'roundId', type: 'uint256' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'getPayout',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'roundId', type: 'uint256' },
      { name: 'user', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'VOTE_FEE',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // Writes
  {
    name: 'vote',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'votedYes', type: 'bool' },
      { name: 'prediction', type: 'uint8' },
    ],
    outputs: [],
  },
  {
    name: 'claimWinnings',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'roundId', type: 'uint256' }],
    outputs: [],
  },
  // Events
  {
    name: 'Voted',
    type: 'event',
    inputs: [
      { name: 'roundId', type: 'uint256', indexed: true },
      { name: 'voter', type: 'address', indexed: true },
      { name: 'votedYes', type: 'bool', indexed: false },
      { name: 'prediction', type: 'uint8', indexed: false },
    ],
  },
  {
    name: 'RoundSettled',
    type: 'event',
    inputs: [
      { name: 'roundId', type: 'uint256', indexed: true },
      { name: 'finalConsensus', type: 'uint8', indexed: false },
      { name: 'pool', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'WinningsClaimed',
    type: 'event',
    inputs: [
      { name: 'roundId', type: 'uint256', indexed: true },
      { name: 'winner', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
] as const

export const ERC20_ABI = [
  {
    name: 'approve',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'allowance',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const

// ─── Multi-token config ───────────────────────────────────────────────────────
// HotTake runs as two separate games, one contract instance per stablecoin.
// USDT and USDC on Celo are both 6-decimal.

export type TokenKey = 'USDT' | 'USDC'

export interface TokenConfig {
  symbol: TokenKey
  decimals: number
  /** ERC-20 token address (Celo mainnet) */
  token: `0x${string}`
  /** HotTake instance configured for this token (set after deploy) */
  contract: `0x${string}`
}

const ZERO = '0x0000000000000000000000000000000000000000' as const

/**
 * Deployed HotTake instance addresses are read from env (gitignored .env.local
 * locally, Vercel project env in production) — NOT committed to source.
 * They're public on-chain regardless; env just keeps them out of the repo.
 */
const envAddr = (v: string | undefined): `0x${string}` =>
  v && /^0x[0-9a-fA-F]{40}$/.test(v) ? (v as `0x${string}`) : ZERO

export const TOKENS: Record<TokenKey, TokenConfig> = {
  USDC: {
    symbol: 'USDC',
    decimals: 6,
    // Celo mainnet USDC (Circle) — verify with `cast call <addr> "decimals()(uint8)"`
    token: '0xcebA9300f2b948710d2653dD7B07f33A8B32118C',
    contract: envAddr(process.env.NEXT_PUBLIC_HOTTAKE_USDC),
  },
  USDT: {
    symbol: 'USDT',
    decimals: 6,
    // Celo mainnet USDT (Tether) — VERIFY on-chain before mainnet (sources disagreed)
    token: '0x48065fBBE25f71C9282ddf5e1cD6D6A887483D5e',
    contract: envAddr(process.env.NEXT_PUBLIC_HOTTAKE_USDT),
  },
}

export const DEFAULT_TOKEN: TokenKey = 'USDC'
