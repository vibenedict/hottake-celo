# HotTake — Design Brief

## Product
HotTake is a daily crypto-native opinion market / prediction game on Celo. One
yes/no debate question drops per day (relationships, food, tech, money,
sports, pop culture, hip-hop, lifestyle). Users pay 0.05 cUSD to vote AND
predict what % of the crowd will agree with them. At midnight UTC the round
settles; the closest predictors split that day's pool, weighted by accuracy.
It's part social poll, part prediction market, part daily habit-loop game
(think Wordle/BeReal cadence, but with a real-money wager on your read of the
crowd).

## Platform & constraints
- Next.js 14 + TypeScript + Tailwind, mobile-first PWA, hard-capped at 480px
  width (`html { max-width: 480px }`) — built to run inside **MiniPay**,
  Celo's in-wallet mobile browser, not as a general desktop site.
- Must respect safe-area insets (notch phones), no scroll bounce, no
  pinch-zoom — should feel like a native app, not a webpage.
- Wallet-gated: users land on a WalletConnect screen before anything else.
  There's also a "demo mode" that fakes data so the UI is explorable without
  a wallet.
- 5 core screens, fixed bottom tab nav + fixed top header (both floating dark
  bars):
  1. **Home** — today's question + vote CTA
  2. **Vote modal** — yes/no choice + 0-100 prediction slider
  3. **Results** — live vote split + countdown + claim winnings
  4. **Leaderboard**
  5. **Profile**

## Current visual language (placeholder — the thing to replace)
The whole design system is explicitly a **Uniswap reskin**: dark near-black
layered surfaces (#0d0e0f base up through #313236), Uniswap's signature
pink/magenta (#FC72FF) as the primary accent with a pink→hot-pink gradient CTA
button, Inter font, heavy rounded corners (12–32px), soft pink glow shadows,
blue/red for yes/no states. Class names literally say `.uni-card`,
`.uni-btn-primary`, etc. (see `tailwind.config.ts` and `src/app/globals.css`).
It reads as a fast prototype styled after Uniswap's mobile app rather than a
brand of its own — this is the main thing a redesign should fix.

## Tone / personality
Playful, a little irreverent, gossipy-debate energy ("Drake or Kendrick",
"pineapple on pizza") wrapped around a real-money prediction mechanic — so the
design needs to balance "fun daily hot-take app" with "you're wagering real
cUSD, trust this."

## What the redesign needs to solve
1. **A distinct brand identity** (color/type/shape language) that isn't
   Uniswap's, while keeping the dark, high-contrast, mobile-native feel
   suited to a MiniPay webview.
2. **Clear visual hierarchy for the core loop**: today's question → vote +
   predict → countdown to settlement → win/lose reveal → leaderboard. The
   prediction-accuracy payout is the novel/hard-to-explain mechanic — the
   design should make "how close was I" legible at a glance (e.g. a strong
   visual metaphor for the consensus bar + the user's prediction marker).
3. **Distinct states for the emotional high points**, not just color swaps:
   - pre-vote
   - voted-and-waiting (countdown running)
   - settled-and-won
   - settled-and-lost
   - claim-available

## Key files for reference
- `tailwind.config.ts`, `src/app/globals.css` — current design tokens
- `src/lib/questions.ts` — question bank + category config
- `src/types/index.ts` — data model (DailyQuestion, UserVote, VoteStats, LeaderboardEntry)
- `src/contracts/HotTake.sol` — on-chain mechanic (fee, prediction, settlement, payout math)
- `src/components/` — existing screens/components to restyle
