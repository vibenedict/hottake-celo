import { DailyQuestion } from '@/types'

export const DAILY_QUESTIONS: DailyQuestion[] = [
  {
    id: 1,
    question: 'Should couples always split the bill 50/50 on a first date?',
    category: 'relationships',
    emoji: '💸',
    yesLabel: 'Yes, always split',
    noLabel: 'No, one person pays',
    date: '2024-01-01',
    poolAmount: 0,
  },
  {
    id: 2,
    question: 'Is pineapple on pizza actually good?',
    category: 'food',
    emoji: '🍕',
    yesLabel: 'Absolutely yes',
    noLabel: 'Never acceptable',
    date: '2024-01-02',
    poolAmount: 0,
  },
  {
    id: 3,
    question: 'Should you text back immediately or wait to not seem desperate?',
    category: 'relationships',
    emoji: '📱',
    yesLabel: 'Reply instantly',
    noLabel: 'Wait a bit',
    date: '2024-01-03',
    poolAmount: 0,
  },
  {
    id: 4,
    question: 'Is skipping the gym once a slippery slope?',
    category: 'lifestyle',
    emoji: '💪',
    yesLabel: 'One skip = done',
    noLabel: 'Rest days are fine',
    date: '2024-01-04',
    poolAmount: 0,
  },
  {
    id: 5,
    question: 'Drake or Kendrick — who won the rap battle overall?',
    category: 'hiphop',
    emoji: '🎤',
    yesLabel: 'Drake',
    noLabel: 'Kendrick',
    date: '2024-01-05',
    poolAmount: 0,
  },
  {
    id: 6,
    question: 'Is it acceptable to wear the same outfit twice in one week?',
    category: 'lifestyle',
    emoji: '👕',
    yesLabel: 'Totally fine',
    noLabel: 'Change it up',
    date: '2024-01-06',
    poolAmount: 0,
  },
  {
    id: 7,
    question: 'Should you always tell your partner your phone password?',
    category: 'relationships',
    emoji: '🔐',
    yesLabel: 'Yes, full transparency',
    noLabel: 'Privacy matters',
    date: '2024-01-07',
    poolAmount: 0,
  },
  {
    id: 8,
    question: 'Is crypto the future of money?',
    category: 'money',
    emoji: '₿',
    yesLabel: 'Absolutely',
    noLabel: 'Too volatile',
    date: '2024-01-08',
    poolAmount: 0,
  },
  {
    id: 9,
    question: 'Should AI replace human customer service entirely?',
    category: 'tech',
    emoji: '🤖',
    yesLabel: 'Yes, it\'s better',
    noLabel: 'Humans are needed',
    date: '2024-01-09',
    poolAmount: 0,
  },
  {
    id: 10,
    question: 'Is working from home better than going to the office?',
    category: 'lifestyle',
    emoji: '🏠',
    yesLabel: 'WFH forever',
    noLabel: 'Office is better',
    date: '2024-01-10',
    poolAmount: 0,
  },
  {
    id: 11,
    question: 'Should athletes stay out of politics?',
    category: 'sports',
    emoji: '🏆',
    yesLabel: 'Stick to sports',
    noLabel: 'Speak your mind',
    date: '2024-01-11',
    poolAmount: 0,
  },
  {
    id: 12,
    question: 'Is social media doing more harm than good to society?',
    category: 'tech',
    emoji: '📲',
    yesLabel: 'More harm',
    noLabel: 'Net positive',
    date: '2024-01-12',
    poolAmount: 0,
  },
  {
    id: 13,
    question: 'Should streaming services remove shows after 1 year?',
    category: 'popculture',
    emoji: '📺',
    yesLabel: 'Good idea',
    noLabel: 'Keep everything',
    date: '2024-01-13',
    poolAmount: 0,
  },
  {
    id: 14,
    question: 'Is it disrespectful to be on your phone during dinner?',
    category: 'lifestyle',
    emoji: '🍽️',
    yesLabel: 'Very disrespectful',
    noLabel: 'Not a big deal',
    date: '2024-01-14',
    poolAmount: 0,
  },
  {
    id: 15,
    question: 'Should billionaires exist?',
    category: 'money',
    emoji: '💰',
    yesLabel: 'Earned it',
    noLabel: 'Wealth cap needed',
    date: '2024-01-15',
    poolAmount: 0,
  },
]

export const CATEGORY_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; emoji: string }
> = {
  relationships: {
    label: 'Relationships',
    color: '#ED4956',
    bg: '#FFF0F1',
    emoji: '❤️',
  },
  sports: {
    label: 'Sports',
    color: '#0095F6',
    bg: '#EBF5FF',
    emoji: '⚽',
  },
  popculture: {
    label: 'Pop Culture',
    color: '#8134AF',
    bg: '#F3E8FF',
    emoji: '🌟',
  },
  money: {
    label: 'Money',
    color: '#2ECC71',
    bg: '#EAFAF1',
    emoji: '💵',
  },
  food: {
    label: 'Food',
    color: '#F58529',
    bg: '#FFF3E0',
    emoji: '🍔',
  },
  tech: {
    label: 'Tech',
    color: '#515BD4',
    bg: '#ECEEFF',
    emoji: '💻',
  },
  hiphop: {
    label: 'Hip-Hop',
    color: '#262626',
    bg: '#F3F3F3',
    emoji: '🎵',
  },
  lifestyle: {
    label: 'Lifestyle',
    color: '#DD2A7B',
    bg: '#FDE8F2',
    emoji: '✨',
  },
}

/**
 * Returns a deterministic question for a given date using day-of-year index.
 */
export function getQuestionForDate(date: Date): DailyQuestion {
  const start = new Date(date.getFullYear(), 0, 0)
  const diff = date.getTime() - start.getTime()
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24))
  const idx = dayOfYear % DAILY_QUESTIONS.length
  const q = { ...DAILY_QUESTIONS[idx] }
  q.date = date.toISOString().split('T')[0]
  return q
}

export function getTodayQuestion(): DailyQuestion {
  return getQuestionForDate(new Date())
}

/** Returns seconds remaining until midnight local time */
export function getSecondsUntilMidnight(): number {
  const now = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  return Math.floor((midnight.getTime() - now.getTime()) / 1000)
}

export function formatCountdown(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`
}

export function formatToken(amount: number, symbol = 'USDC'): string {
  return `$${amount.toFixed(2)} ${symbol}`
}
