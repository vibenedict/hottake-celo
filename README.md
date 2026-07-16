# HotTake 🔥

**[▶ Live demo](https://hottake-seven.vercel.app)** · deployed on Vercel

**The daily opinion & wisdom market on Celo.** One debate drops every day — vote YES or NO, predict what percentage of the crowd will agree with you, and the closest predictors split the day's prize pool. Part social poll, part prediction market, part daily habit loop.

Built as a mobile-first PWA for [MiniPay](https://www.opera.com/products/minipay) (Opera's in-wallet browser on Celo), styled with the **"Terminal Odds"** dark trading-terminal design system.

---

## How it works

1. **Vote** — Pick YES or NO on today's question (e.g. _"Should billionaires exist?"_).
2. **Predict** — Guess the final YES consensus % (0–100). Costs **0.05 cUSD** to enter.
3. **Settle** — At **00:00 UTC** the round closes and the real consensus is tallied on-chain.
4. **Win** — The up-to-10 closest predictors share the pool, weighted by accuracy (a 5% protocol fee is taken on entry).

---

## Tech stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS — "Terminal Odds" tokens (`ht-*`) |
| Fonts | Barlow Condensed · Sora · IBM Plex Mono (`next/font`) |
| Animation | Framer Motion |
| Wallet / chain | wagmi + viem + RainbowKit, targeting Celo & Alfajores |
| Contract | Solidity `^0.8.20` (`HotTake.sol`), compiled with Foundry |
| Currency | cUSD (Celo dollar stablecoin) |

---

## Getting started

**Prerequisites:** Node 18+, npm.

```bash
git clone https://github.com/vibenedict/hottake-celo.git
cd hottake-celo
npm install
npm run dev
```

Open **http://localhost:3000**. On the wallet gate, click **"Explore demo mode instead"** to walk through every screen without a wallet, or connect MiniPay / MetaMask.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint |
| `npm run type-check` | TypeScript type-check (no emit) |

---

## Smart contract

The `HotTake.sol` contract lives at [`src/contracts/HotTake.sol`](src/contracts/HotTake.sol) and is the single source of truth (the frontend ABI in `src/contracts/abi.ts` mirrors it). It handles voting, entry fees, round settlement, and proportional payouts to the closest predictors.

### Build & deploy (Foundry)

A minimal Foundry project lives in [`contracts/`](contracts/) and compiles the canonical contract without duplicating it.

```bash
cd contracts
forge build            # compile (requires solc 0.8.20; via_ir is enabled)
```

Deploy to **Alfajores testnet** (constructor takes no args — it becomes owned by the deployer):

```bash
# import your deployer key once into an encrypted keystore
cast wallet import hottake-deployer --interactive

# fund the deployer address with test CELO for gas:
#   https://faucet.celo.org/alfajores

# deploy
forge create ../src/contracts/HotTake.sol:HotTake \
  --rpc-url https://alfajores-forno.celo-testnet.org \
  --broadcast \
  --account hottake-deployer
```

After deploying, set the resulting address in `CONTRACTS.HOTTAKE` in [`src/contracts/abi.ts`](src/contracts/abi.ts).

> **cUSD address:** the contract's `CUSD` constant must match the target network — Alfajores (`0x874069…369bC1`) or mainnet (`0x765DE8…1282a`). It's currently set to **testnet**; flip it in `HotTake.sol` before a mainnet deploy.

> ⚠️ **Unaudited.** This contract custodies user funds and has not been audited. `claimWinnings` recomputes winners on-chain per claim by iterating all voters, which is gas-heavy at scale. Test thoroughly on Alfajores before considering mainnet.

---

## Project structure

```
src/
├── app/                  # Next.js App Router (layout, page, globals.css)
├── components/
│   ├── layout/           # TopHeader, BottomNav, HomeScreen, WalletConnect, ProfileScreen
│   ├── voting/           # DailyQuestionCard, VoteModal, HowItWorksCard
│   ├── results/          # ResultsScreen (settled-state consensus gauge)
│   ├── leaderboard/      # LeaderboardScreen
│   └── ui/               # Avatar, VoteBar, ConsensusGauge, TickerMarquee, Toast, …
├── hooks/                # useHotTake (contract), useMiniPay (wallet), useCountdown
├── lib/                  # wagmi config, providers, questions + helpers
├── contracts/            # HotTake.sol + generated ABI
└── types/                # shared TypeScript types
contracts/                # Foundry project (foundry.toml) for building/deploying
```

---

## License

ISC
