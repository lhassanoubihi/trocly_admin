# Trocly Admin Web — Technical Architecture

This document outlines the frontend architecture, state orchestration, performance strategy, and accessibility conventions used in `trocly_admin`.

---

## 1. Data Fetching & Resilience (`TanStack Query` + `api.ts`)

- `src/main.tsx` wraps the application in a configured `QueryClientProvider`.
- `App.tsx` loads all administrative datasets concurrently via `Promise.allSettled`, ensuring partial endpoint degradation never blanks the entire dashboard while surfacing a visible `role="alert"` error banner with a one-click **Retry** action.
- `src/api.ts` enforces:
  - 20-second `AbortController` request timeouts.
  - Safe `encodeURIComponent` encoding on all dynamic route parameters and query strings.
  - Global `setUnauthorizedHandler` callback triggering immediate token revocation and state purge on HTTP `401` / `403`.

---

## 2. Code Splitting & Bundle Architecture

- Every major dashboard tab (`OverviewTab`, `DataManagementTabs`, `ExchangesTab`, `AiCyclesTab`, `AnalyticsTab`, `AuditLogsTab`, `SystemHealthTab`) is lazy-loaded via `React.lazy` and wrapped in a dedicated `<ErrorBoundary>` + `<Suspense>` boundary.
- `vite.config.ts` separates heavy vendor chunks (`react-vendor`, `recharts`, `lucide`) via `manualChunks` so routine tab updates do not invalidate long-term browser caches.

---

## 3. Theme, RTL & Accessibility Synchronization

- **Tailwind CSS v4 Dark Mode**: `src/index.css` declares `@custom-variant dark (&:where(.dark, .dark *));`, and `App.tsx` synchronizes `document.documentElement.classList.toggle('dark', dark)` alongside `lang` (`fr` / `ar`) and `dir` (`ltr` / `rtl`) on `<html>`.
- **Logical Layout**: Tables, headers, sidebars, and toast notifications use CSS logical Tailwind utilities (`text-start`, `text-end`, `start-0`, `end-5`, `border-e`, `me-1.5`) so RTL Arabic layouts mirror automatically without overrides.
- **Modal & Keyboard Contract**: `AdminModals` renders `role="dialog" aria-modal="true"` overlays with backdrop-click dismissal, localized `aria-label` close controls, and a global `Escape` listener closing the active modal or mobile drawer.
