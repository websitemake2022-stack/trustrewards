# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## TrustRewards App (artifacts/mobile)

Mobile reward app built with Expo Router.

### Features
- **Login**: Phone number login with OTP verification (demo: any 6 digits)
- **Admin Login**: Phone `9010693756` → direct admin access (no OTP)
- **Dashboard**: Points balance, earnings ($0.003/point), ad watch buttons, live payout feed
- **Ad System**: 30 AdMob + 30 Unity tasks/day, 30s cooldown between tasks, 1 point per task
- **Withdrawal**: Minimum $5.00 (1667 points) via UPI ID
- **Referral**: Unique codes, +20 pts referrer / +10 pts new user after 10 tasks
- **Profile**: Edit name/UPI, set earning goal ($5–$50), stats
- **Admin Panel**: User management, withdrawal approve/reject/mark-paid, ad config view
- **Trust Features**: Live payout feed, platform statistics

### Screens
- `app/login.tsx` — Phone login
- `app/otp.tsx` — OTP verification
- `app/register.tsx` — First-time registration (name + UPI)
- `app/(tabs)/index.tsx` — User dashboard
- `app/(tabs)/withdraw.tsx` — Withdrawal request + history
- `app/(tabs)/referral.tsx` — Referral code sharing
- `app/(tabs)/profile.tsx` — Profile + settings
- `app/(admin)/dashboard.tsx` — Admin overview
- `app/(admin)/users.tsx` — User management
- `app/(admin)/withdrawals.tsx` — Withdrawal management

### Context Providers
- `context/AuthContext.tsx` — Auth state, login, register (AsyncStorage)
- `context/AdContext.tsx` — Ad watching, limits, cooldown
- `context/WithdrawalContext.tsx` — Withdrawal requests and history

### Theme
- Blue + white: Primary `#1565C0`, Background `#F5F8FF`
- Border radius: 12px
