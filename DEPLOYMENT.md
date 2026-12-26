# Shyama Nails & Jewels — Production Deployment & Operations Guide

## 1. Architecture Summary

- **Frontend Dual-PWA (`@shyama/web`, `/frontend`)**: Single Next.js 15 App Router project deployed on **Vercel** (`Root Directory = frontend`), hosting both:
  - **Customer PWA**: `/` (`/`, `/nail-studio`, `/jewellery`, `/pop-ups`, `/gallery`, `/account`, `/offline`, `/manifest.webmanifest`, `/sw.js` cache namespace `shyama-customer-v2`)
  - **Admin PWA**: `/admin/*` (`/admin/login`, `/admin`, `/admin/appointments`, `/admin/products`, `/admin/categories`, `/admin/inventory`, `/admin/stock-movements`, `/admin/nail-services`, `/admin/nail-portfolio`, `/admin/events`, `/admin/customers`, `/admin/enquiries`, `/admin/gallery`, `/admin/settings`, `/admin/admins`, `/admin/offline`, `/admin/manifest.webmanifest`, `/admin/sw.js` cache namespace `shyama-admin-v2`)
  - **Subdomain Support (`src/middleware.ts`)**: `admin.*` hosts automatically map `/` -> `/admin`, `/manifest.webmanifest` -> `/admin/manifest.webmanifest`, and `/sw.js` -> `/admin/sw.js`.
  - **First-Party BFF Proxies**: `/api/customer/v1/[...path]` (`shyama_customer_sid`) and `/api/admin/v1/[...path]` (`shyama_admin_sid`) enforce same-origin CSRF checks and `HttpOnly`, `SameSite=Lax`, `Secure` cookies.
- **Shared REST API (`@shyama/backend`, `/backend`)**: Fastify + TypeScript deployed on **Render** (`render.yaml`).
- **Database Layer (`@shyama/database`, `/database`)**: MongoDB Atlas + Mongoose schemas, indexes, ACID-safe inventory/transaction helpers, and manual Owner bootstrap CLI.
- **Shared Contracts (`@shyama/shared`, `/shared`)**: Design tokens, Zod validators, INR/IST/E.164 phone utilities, DTO types, and BFF proxy engine.

---

## 2. MongoDB Atlas Setup

1. Rotate any temporary Atlas user password previously used during setup. Never store live database URIs in tracked git files.
2. In **Atlas Network Access**, keep `0.0.0.0/0` (required for dynamic Render egress IPs) or configure Render static outbound IPs.
3. Separate databases cleanly:
   - Local development: `MONGODB_DB_NAME=shyama_dev`
   - Staging/Preview: `MONGODB_DB_NAME=shyama_staging`
   - Production: `MONGODB_DB_NAME=shyama_prod`
4. Automated tests (`npm test`) use isolated in-memory `mongodb-memory-server` and never connect to Atlas.

---

## 3. Backend Deployment on Render (`/backend`)

A ready-to-import Blueprint lives in [render.yaml](./render.yaml).

- **Root Directory:** Leave **blank** (monorepo root — required for `@shyama/shared` and `@shyama/database` workspaces)
- **Build Command:** `npm ci --include=dev && npm run build:shared && npm run build:database && npm run build:backend`
- **Start Command:** `npm run start --workspace=@shyama/backend`
- **Health Check:** `/api/v1/health`

### Required Render Environment Variables

Keep exact key spelling matching [backend/.env.example](./backend/.env.example):

```env
NODE_ENV=production
PORT=10000
HOST=0.0.0.0
LOG_LEVEL=info
APP_TIMEZONE=Asia/Kolkata

MONGODB_URI=<your-atlas-connection-string>
MONGODB_DB_NAME=shyama_prod

CLOUDINARY_CLOUD_NAME=<your-cloud-name>
CLOUDINARY_API_KEY=<your-api-key>
CLOUDINARY_API_SECRET=<your-api-secret>

JWT_ACCESS_SECRET=<random-64-char-secret>
CUSTOMER_SESSION_COOKIE_NAME=shyama_customer_sid
ADMIN_SESSION_COOKIE_NAME=shyama_admin_sid
SESSION_TTL_SECONDS=604800
COOKIE_DOMAIN=

CUSTOMER_APP_ORIGINS=https://shyama-theta.vercel.app,https://www.shyamanailsandjewels.com
ADMIN_APP_ORIGINS=https://shyama-theta.vercel.app,https://admin.shyamanailsandjewels.com

OTP_PROVIDER=msg91
OTP_EXPIRY_SECONDS=300
OTP_MAX_ATTEMPTS=5
MSG91_AUTH_KEY=<your-msg91-auth-key>
MSG91_TEMPLATE_ID=<your-msg91-otp-template-id>
MSG91_SENDER_ID=SHYAMA

RATE_LIMIT_MAX=120
RATE_LIMIT_WINDOW_MS=60000
```

> **Production Security Guard:** `backend/src/config/env.ts` refuses to start if `NODE_ENV=production` is paired with `OTP_PROVIDER=dev`, missing `MSG91_*` keys, missing `MONGODB_URI`, or a placeholder `JWT_ACCESS_SECRET`.

### Initial Owner Account Bootstrap (Run Once Manually)

Public admin registration is disabled by design. After deploying MongoDB Atlas + Render, run the manual seed command once from a trusted environment (or Render One-Off Shell) with the three seed variables set temporarily:

```bash
SEED_OWNER_NAME="Shyama Owner" \
SEED_OWNER_EMAIL="owner@shyamanailsandjewels.com" \
SEED_OWNER_PASSWORD="<strong-unique-password>" \
npm run seed:database
```

This idempotently creates:
- Initial `Owner` admin account (without resetting if one already exists)
- Singleton `Settings` document
- Singleton `AvailabilityRule` document (`Asia/Kolkata` studio hours & default break window)

---

## 4. Dual-PWA Frontend Deployment on Vercel (`/frontend`)

1. In Vercel Project Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Next.js (auto-detected)
   - **Current URL:** `https://shyama-theta.vercel.app`
   - **Future Custom Domains:** attach both `www.shyamanailsandjewels.com` and `admin.shyamanailsandjewels.com` to this same Vercel project.

2. Set exact **Vercel Environment Variables** matching [frontend/.env.example](./frontend/.env.example):

```env
NEXT_PUBLIC_APP_NAME=Shyama Nails & Jewels
NEXT_PUBLIC_ADMIN_APP_NAME=Shyama Admin
NEXT_PUBLIC_APP_URL=https://shyama-theta.vercel.app
NEXT_PUBLIC_BRAND_LOGO_URL=/brand/logo-placeholder.svg
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=<your-cloud-name>
BACKEND_API_URL=https://<your-render-backend>.onrender.com
CUSTOMER_SESSION_COOKIE_NAME=shyama_customer_sid
ADMIN_SESSION_COOKIE_NAME=shyama_admin_sid
```

> Never put `JWT_ACCESS_SECRET`, `CLOUDINARY_API_SECRET`, `MSG91_AUTH_KEY`, `MONGODB_URI`, or `SEED_OWNER_PASSWORD` into Vercel frontend environment variables.

---

## 5. Dual-PWA Installation & Offline Verification

### Android Chrome / Desktop Chrome & Edge
- **Customer App:** Visit `https://shyama-theta.vercel.app` (or `https://www.shyamanailsandjewels.com`) and select **Install App**. Installs with manifest `/manifest.webmanifest`, icon `/brand/customer/icon-*.png`, and scope `/`.
- **Admin App:** Visit `https://shyama-theta.vercel.app/admin` (or `https://admin.shyamanailsandjewels.com`) and select **Install App**. Installs with `/admin/manifest.webmanifest`, icon `/brand/admin/icon-*.png`, and isolated `shyama-admin-v2` cache namespace.

### iOS Safari
- Open Customer URL &rarr; Share &rarr; **Add to Home Screen** (`Shyama`).
- Open Admin URL (`/admin`) &rarr; Share &rarr; **Add to Home Screen** (`Shyama Admin`).

### Offline Security Rules Verified
- Customer SW caches only public storefront shell and `/gallery`, `/jewellery`, `/nail-studio`, `/pop-ups`, `/offline`. It strictly bypasses `/api/`, `/account`, and `/admin`.
- Admin SW caches only `/admin/offline` and `/brand/admin/` static assets—zero `/api/` responses or operational records are cached.
- Live offline listeners disable appointment booking submission, appointment approvals, and stock adjustments when disconnected.

---

## 6. Post-Deploy Acceptance Checklist

1. `GET https://<render-url>/api/v1/health` returns `{ "status": "ok", "database": "connected" }`.
2. Sign into `https://shyama-theta.vercel.app/admin/login` with your seeded Owner credentials.
3. Configure Business Settings (`WhatsApp Business Number`, `Studio Address`, `Official Logo`, social links).
4. Create Categories, Jewellery Products (with SKUs/variants/initial stock), Nail Services, Pop-up Events, and Gallery items.
5. Verify Customer public browsing without login, +91 OTP registration (`MSG91`), phone+password login, IST appointment booking (`Pending`), Admin approval conflict check, and WhatsApp enquiry logging without stock deduction.
