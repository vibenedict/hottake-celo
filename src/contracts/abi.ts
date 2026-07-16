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

export const CUSD_ABI = [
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

// Contract addresses
export const CONTRACTS = {
  // Replace with deployed address after deployment
  HOTTAKE: '0x0000000000000000000000000000000000000000' as `0x${string}`,
  // cUSD on Celo mainnet
  CUSD_MAINNET: '0x765DE816845861e75A25fCA122bb6898B8B1282a' as `0x${string}`,
  // cUSD on Alfajores testnet
  CUSD_TESTNET: '0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1' as `0x${string}`,
}
