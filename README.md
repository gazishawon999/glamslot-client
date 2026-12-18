# GlamSlot Client

The GlamSlot web application — a salon appointment booking platform built with
Next.js. Customers browse services, book appointments, pay online via Stripe
Checkout, and manage their profile. Administrators manage services,
appointments, users, and view successful payment transactions from dedicated
dashboard pages.

This repository contains only the frontend. It talks to the separate
Express/Better Auth API in the `glamslot-server` repository, which must be
running for backend-dependent features (auth, services data, bookings,
payments) to work.

## Original Assignment Reference

[View Original Assignment Requirements](docs/Assignment-Requirements.pdf)

The linked PDF is the original 22-page assignment document. A video reference
(`A9_CAT_002.mp4`) was referenced during the project but is unavailable; no
video-only requirements are claimed or implemented from it.

## Implemented Features

- **Public experience** — homepage with featured services (up to 6 newest
  active services) and category highlights; service browsing with search,
  category filtering, sorting (price/newest), and pagination; service detail
  pages. The homepage "Create an account" call-to-action is shown only to
  logged-out visitors.
- **Authentication** — email/password registration and sign-in, plus optional
  "Continue with Google" via Better Auth social sign-in (requires Google OAuth
  configured on the server). Password policy and friendly error messages are
  enforced in the forms; route guards keep private pages protected and send
  signed-in users away from sign-in/sign-up pages.
- **Customer dashboard** — account overview with booking/payment statistics,
  **My Appointments** (list + detail, cancel pending bookings), profile
  management (name, phone, profile image), and booking directly from a service
  detail page (hourly slots, 10:00 AM–8:00 PM; server-validated dates).
- **Payments** — "Pay Now" on confirmed, unpaid appointments redirects to
  Stripe-hosted Checkout. The success page verifies the payment with the
  backend (polling with manual refresh fallback) instead of trusting the
  redirect alone; the cancel page is informational only.
- **Admin dashboard** — salon statistics overview; service management
  (create/edit/deactivate with image upload through the server); appointment
  management (confirm/cancel); user management (search, block/unblock);
  read-only transactions list of successful payments (search + pagination);
  admin profile management.

## Technology Stack

| Technology | Version / notes |
|---|---|
| Next.js | 16.5.2 (App Router, `reactCompiler` enabled) |
| React / React DOM | 19.3.1 |
| Language | JavaScript only (JSX), no TypeScript |
| Styling | Tailwind CSS 4.3.3 (CSS-first `@theme` tokens in `src/app/globals.css`), loaded through `@tailwindcss/turbopack` |
| Fonts | Cormorant Garamond (display) + Manrope (body) via `next/font/google` |
| Auth client | Better Auth React client 1.7.30 |
| Notifications | React Toastify 11.2 via a single `ToastHost` + `notify` helper |
| Linting | ESLint 10 with `eslint-config-next` 16.5.2 |

## Prerequisites

- Node.js (a current LTS release is recommended) and npm
- The GlamSlot API server (`glamslot-server`) running locally — see its README
  for setup — or a deployed API to point at

## Installation and Local Development

```powershell
cd glamslot-client
npm install
Copy-Item .env.example .env.local
```

Then edit `.env.local` (see [Environment Variables](#environment-variables)),
make sure the API server is running, and start the dev server:

```powershell
npm run dev
```

Open http://localhost:3000 in your browser.

## Environment Variables

The client reads its API configuration in `src/lib/env.js`. All variables are
public `NEXT_PUBLIC_*` values — never put secrets in client env vars.

| Variable | Required? | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Recommended | Base URL of the API including the `/api` prefix, e.g. `http://localhost:5000/api`. This is the variable in `.env.example`. |
| `NEXT_PUBLIC_API_BASE_URL` | Optional fallback | Used only if `NEXT_PUBLIC_API_URL` is unset. |
| `NEXT_PUBLIC_AUTH_BASE_URL` | Optional override | Better Auth endpoint base. Defaults to `<API_URL>/auth` derived from the variables above. |

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

If none of the API variables are set, the code falls back to
`http://localhost:5000/api` — convenient locally, but always set the variable
explicitly for any other environment.

## Running the Application

| Command | Description |
|---|---|
| `npm run dev` | Start the development server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint over the project |

There is no automated test script in this repository; `lint` and `build` are
the built-in quality gates. Backend-dependent pages need the Express API
running separately (see the server repository README).

## Authentication and API Integration

- `src/components/providers/AuthProvider.jsx` wraps the app and exposes
  `useAuth()` (`user`, `session`, `isPending`, `role`, `isBlocked`,
  `signOut`, `refetch`) built on Better Auth's React `useSession()`. It also
  checks blocked-account status after sign-in and signs blocked users out
  with an explanatory toast.
- `src/lib/auth-client.js` creates the Better Auth client against
  `AUTH_BASE_URL` (derived in `src/lib/env.js`); session cookies are handled
  by Better Auth itself.
- API calls go through `apiFetch` (`src/lib/api.js`), which attaches the
  Better Auth JWT (official JWT plugin/JWKS) as a `Bearer` token. Access
  tokens are kept **in memory only** — never in `localStorage` — and are
  refreshed automatically on 401 responses.
- Feature API modules live in `src/lib/` (`services-api.js`,
  `appointments-api.js`, `payments-api.js`, `dashboard-api.js`, `users-api.js`,
  `profile-api.js`); each unwraps the server's `{ success, message, data }`
  envelope.
- `src/components/auth/guards.jsx` provides the route guards used by dashboard
  and auth pages (`RequireAuth` with role checks, signed-out-only pages).

## Project Structure

```text
glamslot-client/
├── docs/
│   └── Assignment-Requirements.pdf   # original assignment reference
├── public/
├── src/
│   ├── app/                          # App Router pages & layouts
│   │   ├── page.jsx                  # homepage
│   │   ├── services/                 # browse + detail
│   │   ├── sign-in/  sign-up/        # auth pages
│   │   ├── payment/                  # Stripe success/cancel return pages
│   │   ├── dashboard/
│   │   │   ├── customer/             # overview, appointments, profile
│   │   │   └── admin/                # services, appointments, users,
│   │   │                             # transactions, profile
│   │   ├── globals.css               # Tailwind v4 theme & design tokens
│   │   └── layout.jsx                # fonts, providers, navbar/footer
│   ├── components/
│   │   ├── admin/        # services/appointments/users/transactions managers
│   │   ├── appointments/ # booking form, my appointments, pay-now, badges
│   │   ├── auth/         # forms, guards, dashboard shell, Google button
│   │   ├── dashboard/    # stat cards & overviews
│   │   ├── home/         # hero, featured services, categories
│   │   ├── layout/       # navbar, footer
│   │   ├── payment/      # success polling & cancel views
│   │   ├── profile/      # profile form
│   │   ├── providers/    # AuthProvider, ToastHost
│   │   ├── services/     # browse list, cards, details
│   │   └── ui/           # button, container, confirm dialog
│   ├── constants/        # navigation & home content constants
│   └── lib/              # env, api, auth-client, feature API modules, toast
├── .env.example
├── next.config.mjs       # React Compiler, Turbopack CSS loader, image hosts
└── package.json
```

## Application Routes

**Public:** `/`, `/services`, `/services/[id]`, `/sign-in`, `/sign-up`

**Payment return pages:** `/payment/success`, `/payment/cancel`

**Customer (`/dashboard/customer`):** overview, `/appointments`,
`/appointments/[id]`, `/profile` — `/dashboard` sends signed-in users to their
role's dashboard.

**Admin (`/dashboard/admin`):** overview, `/services`, `/services/new`,
`/services/[id]/edit`, `/appointments`, `/appointments/[id]`, `/users`,
`/transactions`, `/profile`.

Dashboard routes are protected by client guards for UX and, authoritatively,
by the API's JWT + role authorization on every request.

## Troubleshooting

- **Data never loads / services list empty error:** the API is probably not
  running or `NEXT_PUBLIC_API_URL` points at the wrong origin (it must include
  `/api`). Start the server and check the browser console/network tab.
- **Stuck on "Checking your session…":** the auth endpoint
  (`<API_URL>/auth`) is unreachable or CORS/trusted-origin settings on the
  server reject this origin. Verify the server is up and check its logs.
- **Google button errors:** Google sign-in needs `GOOGLE_CLIENT_ID` /
  `GOOGLE_CLIENT_SECRET` and a registered redirect URI on the **server**; the
  client only initiates the flow. Email/password auth works without it.
- **Remote images fail to load:** `next/image` only allows
  `images.unsplash.com` and `i.ibb.co` (see `remotePatterns` in
  `next.config.mjs`). Images from other hosts are rejected by design.
- **Payments behave oddly locally:** checkout is server-driven Stripe hosted
  Checkout in test mode; success is only shown after the server verifies the
  webhook-fed payment status. Local webhook delivery needs the Stripe CLI
  forwarding to your server — see the server README.
- **Port already in use:** the dev server defaults to 3000 (API to 5000). Free
  the port or start with a different one, e.g. `npm run dev -- -p 3001`, and
  update the server's `CLIENT_URL` accordingly.
- **Lint/build failures after styling changes:** Tailwind utilities require
  the Turbopack CSS loader configured in `next.config.mjs`; run
  `npm run lint` and `npm run build` to see the exact error.

## Deployment Notes

A production deployment needs:

- A deployed, publicly reachable Express API (the client has no backend of
  its own).
- Production values: `NEXT_PUBLIC_API_URL=https://<your-production-api-url>/api`
  set at build time (these variables are inlined by Next.js). When the API is
  deployed on a separate origin without a custom domain, use the same-origin
  proxy instead: set `NEXT_PUBLIC_API_URL` to this app's own origin + `/api`
  and set the build-time `API_PROXY_DESTINATION=https://<your-api-host>`
  (see `.env.example`); `next.config.mjs` then rewrites `/api/*` to the API so
  auth cookies stay first-party. The Stripe webhook must still be registered
  directly on the API host, bypassing the proxy.
- Server-side `CLIENT_URL` / CORS / Better Auth trusted origins matching this
  app's deployed origin, and the Google OAuth redirect URI updated if Google
  login is enabled.
- Stripe success/cancel URLs on the server pointing at this app's
  `/payment/success` and `/payment/cancel` routes, with live-mode keys and a
  registered webhook endpoint when going live.

No live deployment URL is documented here yet, so none is claimed.
