# Shyama Nails & Jewels

Dual-PWA luxury boutique platform for **Shyama Nails & Jewels** — featuring a public Customer storefront & appointment booking PWA alongside a private RBAC Admin operations console, backed by one Fastify REST API and MongoDB Atlas database.

## Monorepo Workspaces

- **`shared/` (`@shyama/shared`)** — Shared brand design tokens, domain constants, Zod validation schemas, INR/IST/phone/DOB utilities, DTO contracts, and first-party Next.js BFF proxy helper.
- **`database/` (`@shyama/database`)** — MongoDB Atlas Mongoose connection manager, transaction helper, 16 domain models & indexes, and idempotent seeder.
- **`backend/` (`@shyama/backend`)** — Shared Fastify TypeScript REST API (`/api/v1`), OTP/JWT/RBAC authentication, public read APIs, booking/availability engine, concurrency-safe inventory/stock movements, and Cloudinary signature service.
- **`frontend/` (`@shyama/web`)** — Single Next.js 15 App Router project (BoardUI + Tailwind CSS v4 + `@remixicon/react`) delivering both the **Customer PWA** (`/`) and **Admin PWA** (`/admin`).

## Local Development Quickstart

1. Copy environment templates:
   - `frontend/.env.local` from `frontend/.env.example`
   - `backend/.env` from `backend/.env.example` (set `MONGODB_URI`, `JWT_ACCESS_SECRET`, `OTP_PROVIDER=dev`, and optional `CLOUDINARY_*` keys)
2. Install dependencies & build shared packages:
   ```bash
   npm install
   npm run build:shared && npm run build:database && npm run build:backend
   ```
3. Bootstrap initial `Owner` admin & singleton `Settings` / `AvailabilityRule` (once per DB):
   ```bash
   npm run seed:database
   ```
4. Start Backend & Frontend dev servers:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

## Workspace Commands

| Command | Purpose |
| --- | --- |
| `npm run build` | Build `shared`, `database`, `backend`, and `frontend` |
| `npm run typecheck` | Run `tsc --noEmit` across all 4 workspaces |
| `npm run lint` | Run Next.js ESLint checks (`@shyama/web`) |
| `npm run test:shared` | Run unit tests for phone, DOB, INR, WhatsApp & BFF CSRF logic |
| `npm run test:database` | Run isolated `mongodb-memory-server` schema, index & seed tests |
| `npm run test:backend` | Run isolated `mongodb-memory-server` API, auth, RBAC, booking & inventory tests |
| `npm run seed:database` | Manual CLI to seed `Settings`, studio hours, and initial `Owner` |

## Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** and **[render.yaml](./render.yaml)** for full Render, Vercel (`https://shyama-theta.vercel.app`), MongoDB Atlas, MSG91, Cloudinary, and dual-PWA instructions.
