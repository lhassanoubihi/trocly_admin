# Trocly Admin Web (`trocly_admin`)

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack%20Query-5-FF4154?logo=reactquery&logoColor=white)](https://tanstack.com/query)

Official web administration and moderation back-office for **Trocly Morocco** (`PI_4A_12 · ENSAM Meknès`). Provides real-time KPI oversight, pre-publication listing review, member CRUD & suspension, report resolution, QR meeting monitoring, 3-way barter cycle inspection, analytics charts, immutable admin audit logs, and live system health diagnostics — fully bilingual **French / Arabic (RTL)** with synchronized **Dark / Light Mode**.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Security Controls](#security-controls)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Testing & Production Build](#testing--production-build)
- [Deployment & CI/CD](#deployment--cicd)

---

## Features

- **Pre-Publication Moderation Queue**: Inspect listing photos, bilingual FR/AR titles and descriptions, approve & publish in one click, reject with mandatory reason notification, or delete permanently.
- **Listings & Batch Arabic Translation**: Filter by status or search query, trigger server-side batch FR→AR translation, archive/approve items (safeguarded against altering `exchanged` items), and export sanitized CSV reports.
- **Member Management (CRUD)**: Create, edit, promote/demote roles (`user` / `admin`), suspend/reactivate (with confirmation & self-protection), and delete accounts safely.
- **Reports, QR Meetings & 3-Way Cycles**: Resolve abuse reports (optionally archiving reported listings), track Safe Zone QR meetings, and monitor detected/active `A → B → C → A` barter cycles.
- **Analytics & System Health**: 14-day trend charts, category distribution, live `/admin/system-health` diagnostics, and exportable Admin Audit Logs.
- **Responsive UX & Accessibility**: Collapsible mobile/tablet drawer sidebar, URL hash tab persistence (`#overview`, `#pending`, etc.), `Escape` key modal dismissal, `aria-modal` dialogs, `role="alert"` error banners with retry, and skeleton loading states.

---

## Architecture

```text
src/
├── main.tsx                        # React 19 entry point wrapped in TanStack QueryClientProvider
├── App.tsx                         # Authenticated dashboard shell, hash routing, TanStack Query orchestration
├── api.ts                          # Typed fetch wrapper (20s AbortController timeout, 401/403 auto-logout)
├── index.css                       # Tailwind CSS v4 @custom-variant dark & theme scrollbar styling
├── types/admin.ts                  # Shared domain types, tab keys & Moroccan city/category catalogs
├── utils/csv.ts                    # OWASP spreadsheet formula-injection safe CSV exporter
└── components/
    ├── LoginView.tsx               # Admin email/password & WhatsApp OTP sign-in screen
    ├── AdminModals.tsx             # Accessible Listing Inspection, Reject Reason & User CRUD modals
    ├── ErrorBoundary.tsx           # Per-tab React error boundary with localized FR/AR recovery
    ├── OverviewTab.tsx             # Lazy-loaded KPI overview & Recharts summary charts
    ├── DataManagementTabs.tsx      # Lazy-loaded Pending, Listings, Users & Reports management tables
    ├── ExchangesTab.tsx            # Lazy-loaded QR handover meetings table
    ├── AiCyclesTab.tsx             # Lazy-loaded AI moderation & 3-way cycles view
    ├── AnalyticsTab.tsx            # Lazy-loaded 14-day activity analytics & city breakdown
    ├── AuditLogsTab.tsx            # Lazy-loaded immutable admin action log
    └── SystemHealthTab.tsx         # Lazy-loaded backend/DB/AI/chat telemetry dashboard
```

See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for data-fetching, bundle-splitting, and theme/RTL details.

---

## Security Controls

- **Zero Hardcoded Credentials**: Login inputs start empty with `autoComplete` hints; automated tests verify no default credentials are ever committed.
- **Session-Scoped Tokens**: Admin JWTs are stored in `sessionStorage` (purging any legacy `localStorage` entries) and cleared alongside all cached PII state upon logout or HTTP `401/403`.
- **Production Origin Lock**: Target API switching is strictly disabled outside `localhost` / `127.0.0.1`; production builds communicate exclusively with `VITE_API_URL` (default `https://troclyapi-production.up.railway.app`).
- **OWASP CSV Injection Protection**: `sanitizeCsvCell` prefixes leading `=`, `+`, `-`, `@` (including after leading tabs/whitespace) with `'` and quotes all cells and headers.
- **HTTP Security Headers & CSP**: Configured via `index.html` and `netlify.toml` (`Content-Security-Policy`, `X-Frame-Options: DENY`, `Referrer-Policy`, `X-Content-Type-Options: nosniff`), plus `referrerPolicy="no-referrer"` on user-uploaded photos.

---

## Quick Start

### Prerequisites

- **Node.js** `>= 22.x`

### Local Development

```bash
# 1. Install dependencies
npm ci

# 2. Start Vite dev server on http://localhost:5173
npm run dev
```

Sign in with an administrator account provisioned on `trocly_api` (either a PostgreSQL user with `role = 'admin'` or credentials configured via `ADMIN_EMAIL` / `ADMIN_PASSWORD`).

---

## Environment Variables

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `VITE_API_URL` | No | `https://troclyapi-production.up.railway.app` | Target `trocly_api` HTTPS origin locked in production builds. |

---

## Testing & Production Build

```bash
# Run automated Node test suite
npm test

# TypeScript strict check + Vite production bundle
npm run build

# Preview production bundle locally
npm run preview
```

---

## Deployment & CI/CD

- **GitHub Pages**: `.github/workflows/deploy.yml` runs `npm ci`, `npm test`, and `npm run build`, then publishes `./dist` automatically on pushes to `main`.
- **Netlify**: Pre-configured in `netlify.toml` with SPA fallback routing and strict security headers.

## Related Repositories

- **Backend API (NestJS)**: [`trocly_api`](https://github.com/DandaneRida/trocly_api)
- **Mobile App (Flutter)**: [`trocly_mobile`](https://github.com/DandaneRida/trocly_mobile)
