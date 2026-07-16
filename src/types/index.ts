export type Category =
  | 'relationships'
  | 'sports'
  | 'popculture'
  | 'money'
  | 'food'
  | 'tech'
  | 'hiphop'
  | 'lifestyle'

export interface DailyQuestion {
  id: number
  question: string
  category: Category
  emoji: string
  yesLabel: string
  noLabel: string
  date: string // YYYY-MM-DD
  poolAmount: number // in cUSD
}

export interface UserVote {
  questionId: number
  vote: 'yes' | 'no'
  prediction: number // 0-100, % they predict voted YES
  txHash?: string
  timestamp: number
}

export interface VoteStats {
  questionId: number
  yesCount: number
  noCount: number
  totalVotes: number
  yesPercent: number
  noPercent: number
  finalConsensus?: number // set at midnight
  poolAmount: number
}

export interface LeaderboardEntry {
  rank: number
  address: string
  displayName: string
  avatar: string
  prediction: number
  vote: 'yes' | 'no'
  accuracy: number // how close prediction was to consensus
  winnings: number // cUSD
  isCurrentUser?: boolean
}

export type AppScreen = 'home' | 'vote' | 'results' | 'leaderboard' | 'profile'

export interface ContractVoteData {
  vote: boolean // true = yes
  prediction: number // 0-100
  timestamp: bigint
  claimed: boolean
}
